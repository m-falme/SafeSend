import { Component } from "react";
import { useLocation } from "react-router-dom";

/**
 * Stops a failed lazy page from leaving the app stuck on the loading
 * skeleton. Resets when the user navigates so one broken route does not
 * poison the next.
 */
class Boundary extends Component {
  state = { error: null, resetKey: this.props.resetKey };

  static getDerivedStateFromError(error) {
    return { error };
  }

  static getDerivedStateFromProps(props, state) {
    if (props.resetKey !== state.resetKey) {
      return { error: null, resetKey: props.resetKey };
    }
    return null;
  }

  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto w-full max-w-md px-5 py-16 text-center">
          <h1 className="text-xl font-semibold text-foreground">This page failed to load</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            A refresh usually clears it after a code change. If it keeps happening, go back and try
            another page.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Refresh
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function RouteErrorBoundary({ children }) {
  const location = useLocation();
  return <Boundary resetKey={location.key}>{children}</Boundary>;
}

export default RouteErrorBoundary;
