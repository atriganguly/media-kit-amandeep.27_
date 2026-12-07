import { Component, type ReactNode } from 'react';

interface Props {
  /** A new value (e.g. edited content) gives the children another try. */
  resetKey: unknown;
  children: ReactNode;
}

/** Shows a short message instead of a blank page if the kit cannot be drawn. */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous: Props) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) {
      this.setState({ failed: false });
    }
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main role="alert" className="mx-auto max-w-md px-6 py-24 text-center">
        <p>Something went wrong while showing this page. Please refresh to try again.</p>
      </main>
    );
  }
}
