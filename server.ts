import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import fetch from "node-fetch";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

dotenv.config();

console.log("[Server] SERVER.TS LOADING...");
console.log("[Server] Starting with NODE_ENV:", process.env.NODE_ENV);
console.log("[Server] Current Directory:", process.cwd());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // 1. GLOBAL REWRITER (Must be first)
  app.use((req, res, next) => {
    const originalUrl = req.url;
    
    // Handle subpath routing for API and Assets
    const subpathTriggers = ['/api/', '/src/', '/assets/', '/@vite/', '/@id/', '/node_modules/'];
    for (const trigger of subpathTriggers) {
      const index = req.url.indexOf(trigger);
      if (index > 0) {
        const newUrl = req.url.substring(index);
        req.url = newUrl;
        (req as any).originalUrl = newUrl;
        console.log(`[Server] Subpath Rewrite: ${originalUrl} -> ${newUrl} (${req.method})`);
        break;
      }
    }
    next();
  });

  // 2. BODY PARSERS
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  // 3. LOGGER (With status code)
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      const isAsset = req.url.includes('/src/') || req.url.includes('/assets/') || req.url.includes('/node_modules/') || req.url.includes('/@vite/') || req.url.includes('/@id/');
      const isSuccess = res.statusCode < 400;
      
      if (isAsset && isSuccess) return;
      
      console.log(`[Server] ${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`);
    });
    next();
  });

  app.get("/ping", (req, res) => res.send("pong"));

  // API Router
  const apiRouter = express.Router();

  // Ensure API always returns JSON and handles CORS preflights
  apiRouter.use((req, res, next) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    console.log(`[Server] API Request: ${req.method} ${req.url}`);
    next();
  });

  // Health check endpoint
  apiRouter.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Shared Gemini client factory (server-side only)
  const createGeminiClient = () => {
    const apiKey = [
      process.env.GEMINI_API_KEY,
      process.env.HabioAppKey,
      process.env.GOOGLE_API_KEY,
    ].find(
      (k) =>
        k &&
        k.length >= 10 &&
        !k.toLowerCase().includes("todo") &&
        !k.toLowerCase().includes("your_")
    );

    if (!apiKey) {
      return null;
    }

    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // API route for AI chat (Gemini & OpenRouter)
  apiRouter.all("/chat", async (req, res) => {
    if (req.method === 'GET') {
      return res.json({ status: "ok", message: "AI Chat API is ready. Please use POST to chat." });
    }
    
    if (req.method !== 'POST') {
      return res.status(405).json({ error: "METHOD_NOT_ALLOWED", message: "Please use POST for AI chat." });
    }

    console.log("[Server] Received chat request (POST)");
    try {
      const { contents, systemInstruction, tools, model: requestedModel } = req.body || {};
      if (!Array.isArray(contents) || contents.length === 0) {
        return res.status(400).json({
          error: "INVALID_REQUEST",
          message: "Request body must include a non-empty contents array."
        });
      }

      const modelName = typeof requestedModel === 'string' && requestedModel.trim()
        ? requestedModel.trim()
        : 'gemini-flash-latest';

      const isGeminiModel = modelName.startsWith('gemini-') && !modelName.includes('/');

      if (isGeminiModel) {
        const ai = createGeminiClient();
        if (!ai) {
          return res.status(500).json({
            error: "GEMINI_KEY_MISSING",
            message: "Gemini API key is not configured on the server. Please check Settings > Secrets to verify your key."
          });
        }

        console.log(`[Server] Calling Gemini API on server (Model: ${modelName})`);
        const config: any = {
          systemInstruction,
          tools: Array.isArray(tools) && tools.length > 0 ? [{ functionDeclarations: tools }] : undefined,
        };

        // Set thinkingLevel to MINIMAL for Gemini 3 Flash models to avoid thought signature issues
        if (modelName.includes('gemini-3') && modelName.includes('flash')) {
          config.thinkingConfig = { thinkingLevel: ThinkingLevel.MINIMAL };
        }

        const response = await ai.models.generateContent({
          model: modelName,
          contents,
          config,
        });

        return res.json({
          candidates: [{
            content: {
              role: "model",
              parts: response.candidates?.[0]?.content?.parts || []
            },
            finishReason: response.candidates?.[0]?.finishReason || "STOP"
          }]
        });
      }
      
      // OpenRouter handling
      const openRouterKey = process.env.OPENROUTER_API_KEY;

      if (!openRouterKey) {
        return res.status(500).json({ 
          error: "OPENROUTER_KEY_MISSING",
          message: "OpenRouter API key is not configured on the server. Please set OPENROUTER_API_KEY in the Secrets tab." 
        });
      }

      console.log(`[Server] Using OpenRouter for model: ${modelName}`);
      
      // Convert Gemini format to OpenAI format for OpenRouter
      const messages = [];
      if (systemInstruction) {
        messages.push({ role: "system", content: systemInstruction });
      }
      
      for (const content of contents) {
        const role = content.role === 'model' ? 'assistant' : 'user';
        const text = (content.parts || []).map((p: any) => p.text || '').join('\n');
        messages.push({ role, content: text });
      }

      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${openRouterKey}`,
          "HTTP-Referer": "https://habio.app",
          "X-Title": "Habio",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: modelName,
          messages: messages
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenRouter API error: ${errorText}`);
      }

      const data: any = await response.json();
      
      // Convert OpenAI format back to Gemini format for the frontend
      return res.json({
        candidates: [{
          content: {
            role: "model",
            parts: [{ text: data.choices[0].message.content }]
          },
          finishReason: "STOP"
        }]
      });

    } catch (error: any) {
      console.error("[Server] Chat Proxy Error:", error);
      
      let errorMessage = error.message || "An error occurred while processing the chat request.";
      let statusCode = typeof error.status === 'number' && error.status >= 400 && error.status < 600
        ? error.status
        : 500;
      
      // Try to parse JSON error messages from the Gemini SDK
      try {
        if (errorMessage.startsWith('{')) {
          const parsed = JSON.parse(errorMessage);
          if (parsed.error && parsed.error.message) {
            errorMessage = parsed.error.message;
          }
          if (parsed.error && typeof parsed.error.code === 'number') {
            statusCode = parsed.error.code;
          }
        }
      } catch (e) {
        // Ignore parsing errors
      }

      res.status(statusCode).json({ 
        error: "CHAT_PROXY_ERROR",
        message: errorMessage
      });
    }
  });

  // Catch-all for API routes to prevent HTML fallback
  apiRouter.use((req, res) => {
    console.warn(`[Server] API Route Not Found: ${req.method} ${req.url} (Original: ${req.originalUrl})`);
    res.status(404).json({ 
      error: "API_ROUTE_NOT_FOUND", 
      message: `Route ${req.method} ${req.url} not found`,
      debug: {
        method: req.method,
        url: req.url,
        originalUrl: req.originalUrl,
        baseUrl: req.baseUrl
      }
    });
  });

  // Mount API router BEFORE Vite middleware
  app.use("/api", apiRouter);
  
  // Also handle /api/chat/ with trailing slash
  app.post("/api/chat/", (req, res) => {
    res.redirect(307, "/api/chat");
  });

  // Global Error Handler for API and other errors
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error(`[Server] Error: ${err.message}`);
    if (req.url.startsWith('/api/')) {
      return res.status(err.status || 500).json({
        error: err.name || "SERVER_ERROR",
        message: err.message || "An unexpected error occurred",
        details: process.env.NODE_ENV === 'development' ? err.stack : undefined
      });
    }
    next(err);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    console.log("[Server] Initializing Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    console.log("[Server] Vite middleware ready");
    app.use(vite.middlewares);
  } else {
    console.log("[Server] Running in PRODUCTION mode");
    // Serve static files from the dist directory in production
    const distPath = path.join(process.cwd(), 'dist');
    console.log("[Server] Serving static files from:", distPath);
    app.use(express.static(distPath));
    
    // SPA fallback: serve index.html for all other routes
    app.get('*', (req, res) => {
      console.log(`[Server] SPA Fallback for: ${req.url}`);
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
