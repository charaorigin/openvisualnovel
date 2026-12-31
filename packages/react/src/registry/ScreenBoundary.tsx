import { Component, type ReactNode } from 'react';

interface BoundaryProps {
  children: ReactNode;
  fallback(retry: () => void): ReactNode;
}

export class ScreenBoundary extends Component<BoundaryProps> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return this.props.fallback(() => this.setState({ failed: false }));
    }
    return this.props.children;
  }
}
