import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

interface SafeComponentProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  componentName?: string;
}

interface SafeComponentState {
  hasError: boolean;
  error: Error | null;
}

export class SafeComponent extends React.Component<SafeComponentProps, SafeComponentState> {
  constructor(props: SafeComponentProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): SafeComponentState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error(`Error in ${this.props.componentName || 'SafeComponent'}:`, error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <Card className="medical-card border-orange-200 bg-orange-50/50">
          <CardHeader className="medical-header bg-orange-100">
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <AlertTriangle className="w-5 h-5" />
              Component Error
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-3">
              <p className="text-sm text-orange-700">
                {this.props.componentName || 'This component'} encountered an error and couldn't load properly.
              </p>
              <p className="text-xs text-orange-600 font-mono">
                {this.state.error?.message}
              </p>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => this.setState({ hasError: false, error: null })}
                className="flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      );
    }

    return this.props.children;
  }
}

// HOC wrapper for functional components
export function withSafeComponent<P extends object>(
  Component: React.ComponentType<P>,
  componentName?: string
) {
  return function SafeWrappedComponent(props: P) {
    return (
      <SafeComponent componentName={componentName}>
        <Component {...props} />
      </SafeComponent>
    );
  };
}