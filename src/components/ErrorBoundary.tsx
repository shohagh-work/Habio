import React, { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let errorMessage = "Something went wrong. Our mindful guides are working on it.";
      
      try {
        // Check if it's our JSON error from Firestore
        if (this.state.error?.message) {
          const parsed = JSON.parse(this.state.error.message);
          if (parsed.error && parsed.operationType) {
            errorMessage = `A connection issue occurred during a ${parsed.operationType} operation. Please check your permissions or try again later.`;
          }
        }
      } catch (e) {
        // Not a JSON error, use default
      }

      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-background p-8 text-center">
          <div className="w-20 h-20 rounded-3xl bg-rose-500/10 flex items-center justify-center text-rose-500 mb-8">
            <AlertTriangle size={40} />
          </div>
          <h1 className="text-3xl font-headline font-light text-on-surface mb-4">Unexpected Disturbance</h1>
          <p className="text-on-surface-variant max-w-md mb-8">
            {errorMessage}
          </p>
          <button
            onClick={this.handleReset}
            className="flex items-center gap-3 px-8 py-4 bg-primary text-on-primary rounded-2xl font-bold hover:opacity-90 transition-all shadow-xl shadow-primary/20"
          >
            <RefreshCw size={20} />
            <span>Refresh Journey</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
