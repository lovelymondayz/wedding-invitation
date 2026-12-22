import { Component, ErrorInfo, ReactNode } from 'react';
import { TriangleAlert } from 'lucide-react'

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-surface-alt">
          <div className="text-center max-w-md p-8">
            <div className="text-6xl mb-4"><TriangleAlert size={64} strokeWidth={1.5} aria-hidden="true" /></div>
            <h1 className="font-display text-2xl text-text mb-4">Something went wrong</h1>
            <p className="text-text-muted mb-6">An unexpected error occurred. Please refresh the page or try again later.</p>
            <button
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
