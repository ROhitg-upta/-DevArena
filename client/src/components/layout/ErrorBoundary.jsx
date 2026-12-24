import { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('[ErrorBoundary]', error, info);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
        <Card variant="hero" className="w-full max-w-md">
          <CardContent className="flex flex-col items-center gap-5 p-9 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-destructive-surface text-destructive">
              <AlertTriangle className="h-6 w-6" strokeWidth={1.75} />
            </span>
            <div className="space-y-2">
              <p className="font-overline text-destructive">UNEXPECTED ERROR</p>
              <h1 className="font-display text-2xl font-semibold tracking-[-0.025em] text-foreground">
                Something went wrong
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                An unexpected error interrupted this view. Reload the page or return home to keep going.
              </p>
              {import.meta.env.DEV && this.state.error?.message && (
                <p className="mt-3 rounded-[14px] border border-hairline bg-surface-inset px-3.5 py-2.5 text-left font-mono text-xs text-destructive">
                  {this.state.error.message}
                </p>
              )}
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              <Button variant="secondary" onClick={() => window.location.reload()}>
                <RefreshCw className="h-4 w-4" />
                Reload page
              </Button>
              <Button onClick={this.handleReset}>Return home</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
}
