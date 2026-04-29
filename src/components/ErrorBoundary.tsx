import { Component, ErrorInfo, ReactNode } from "react";
import { Link } from "react-router";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled error:", error, info);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-8 text-center">
        <h1 className="font-pixel text-xl md:text-2xl">Something broke.</h1>
        <p className="text-lg text-(--color-gb-shadow)">
          {this.state.error.message}
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={this.reset}
            className="pixel-button"
          >
            Retry
          </button>
          <Link to="/" onClick={this.reset} className="pixel-button">
            Home
          </Link>
        </div>
      </div>
    );
  }
}
