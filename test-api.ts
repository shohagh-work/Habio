
import fetch from 'node-fetch';

async function test() {
  try {
    console.log('Testing Gemini API proxy...');
    const res = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'Hello, say "API is working!"' }] }],
        model: 'gemini-2.0-flash'
      })
    });
    
    const data = await res.json();
    if (res.ok) {
      console.log('Success:', data.candidates[0].content.parts[0].text);
    } else {
      console.error('Error:', JSON.stringify(data, null, 2));
    }
  } catch (e) {
    console.error('Failed to connect:', e.message);
  }
}

test();
