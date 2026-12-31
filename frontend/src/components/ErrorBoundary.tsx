import { Component, ErrorInfo, ReactNode } from 'react';
import { Notice } from './ui/Notice';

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
        <Notice
          title="Something went wrong"
          action={
            <button type="button" onClick={() => window.location.reload()} className="btn-primary">
              Refresh Page
            </button>
          }
        >
          An unexpected error occurred. Please refresh the page or try again later.
        </Notice>
      );
    }

    return this.props.children;
  }
}
