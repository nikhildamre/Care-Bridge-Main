import React from 'react';
import { AlertTriangle, RefreshCw, Home, Database, Wifi, Shield } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';

interface ErrorBoundaryProps {
  children?: React.ReactNode;
  error?: Error | string;
  systemStatus?: any;
  onRetry?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
      errorInfo: null
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  private getErrorType(error: Error | string) {
    const message = (typeof error === 'string' ? error : error.message).toLowerCase();
    
    if (message.includes('token') || message.includes('auth') || message.includes('unauthorized')) {
      return { type: 'auth', icon: Shield, color: 'bg-orange-100 text-orange-800 border-orange-200' };
    }
    
    if (message.includes('network') || message.includes('fetch') || message.includes('timeout')) {
      return { type: 'network', icon: Wifi, color: 'bg-blue-100 text-blue-800 border-blue-200' };
    }
    
    if (message.includes('database') || message.includes('offline')) {
      return { type: 'database', icon: Database, color: 'bg-purple-100 text-purple-800 border-purple-200' };
    }
    
    return { type: 'general', icon: AlertTriangle, color: 'bg-red-100 text-red-800 border-red-200' };
  }

  private getSuggestions(errorType: string) {
    switch (errorType) {
      case 'auth':
        return [
          'Try refreshing the page to get a new authentication token',
          'Clear browser cache and cookies, then log in again',
          'If using demo mode, ensure you\'re using valid demo credentials'
        ];
      case 'network':
        return [
          'Check your internet connection',
          'Try refreshing the page',
          'The system will automatically switch to demo mode if backend is unavailable'
        ];
      case 'database':
        return [
          'The system is running in demo mode with limited functionality',
          'Backend database may be temporarily unavailable',
          'Try again in a few minutes or contact system administrator'
        ];
      default:
        return [
          'Try refreshing the page',
          'Clear browser cache if the problem persists',
          'Contact support if this issue continues'
        ];
    }
  }

  render() {
    const { error: propError, systemStatus, onRetry } = this.props;
    const error = propError || this.state.error;

    if (error || this.state.hasError) {
      const errorInfo = this.getErrorType(error!);
      const suggestions = this.getSuggestions(errorInfo.type);

      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <Card className="max-w-3xl w-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <errorInfo.icon className="h-6 w-6 text-destructive" />
                <span>Application Error</span>
                <Badge variant="outline" className={errorInfo.color}>
                  {errorInfo.type.charAt(0).toUpperCase() + errorInfo.type.slice(1)} Error
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-muted p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Error Details:</h3>
                <p className="text-sm text-muted-foreground font-mono break-words">
                  {typeof error === 'string' ? error : error?.message || 'An unexpected error occurred'}
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                <h3 className="font-semibold mb-3 text-blue-800">Suggested Solutions:</h3>
                <ul className="list-disc list-inside space-y-2 text-sm text-blue-700">
                  {suggestions.map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                  ))}
                </ul>
              </div>

              {systemStatus && (
                <div className="bg-muted p-4 rounded-lg">
                  <h3 className="font-semibold mb-3">System Status:</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <strong>Status:</strong> <Badge variant="outline" className={
                        systemStatus.overall === 'healthy' ? 'bg-green-100 text-green-800 border-green-200' :
                        systemStatus.overall === 'degraded' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                        'bg-red-100 text-red-800 border-red-200'
                      }>
                        {systemStatus.overall || 'Unknown'}
                      </Badge>
                    </div>
                    <div>
                      <strong>Mode:</strong> <Badge variant="outline">
                        {systemStatus.mode || 'Unknown'}
                      </Badge>
                    </div>
                    <div>
                      <strong>Last Check:</strong> {systemStatus.timestamp ? new Date(systemStatus.timestamp).toLocaleString() : 'Never'}
                    </div>
                    <div>
                      <strong>Services:</strong> {systemStatus.services?.length || 0} monitored
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                {onRetry && (
                  <Button onClick={onRetry} className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Try Again
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  onClick={() => window.location.reload()}
                  className="flex items-center gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  Refresh Page
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    localStorage.clear();
                    window.location.href = '/';
                  }}
                  className="flex items-center gap-2"
                >
                  <Home className="h-4 w-4" />
                  Reset & Go Home
                </Button>
              </div>

              {error && typeof error !== 'string' && (
                <details className="text-sm">
                  <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                    Technical Details (for developers)
                  </summary>
                  <div className="mt-3 space-y-3">
                    <div className="p-3 bg-muted rounded text-xs">
                      <strong>Stack Trace:</strong>
                      <pre className="mt-1 overflow-auto whitespace-pre-wrap">
                        {error.stack}
                      </pre>
                    </div>
                    {this.state.errorInfo?.componentStack && (
                      <div className="p-3 bg-muted rounded text-xs">
                        <strong>Component Stack:</strong>
                        <pre className="mt-1 overflow-auto">
                          {this.state.errorInfo.componentStack}
                        </pre>
                      </div>
                    )}
                  </div>
                </details>
              )}
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

// Functional component version for simple error display
export function SimpleErrorBoundary({ error }: { error: string }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center space-y-4">
        <AlertTriangle className="w-16 h-16 mx-auto text-destructive" />
        <h2 className="text-xl font-semibold">Application Error</h2>
        <p className="text-muted-foreground">{error}</p>
        <Button onClick={() => window.location.reload()}>
          Reload Application
        </Button>
      </div>
    </div>
  );
}