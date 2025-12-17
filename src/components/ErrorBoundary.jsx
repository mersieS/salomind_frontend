import React from 'react'

/**
 * ErrorBoundary Component
 * 
 * Provides graceful error handling for the application by catching JavaScript errors
 * anywhere in the component tree and displaying a fallback UI.
 * Implements requirement 5.4 for error handling.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, errorInfo: null }
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    // Log error details for debugging
    console.error('ErrorBoundary caught an error:', error, errorInfo)
    
    this.setState({
      error: error,
      errorInfo: errorInfo
    })
  }

  handleRetry = () => {
    // Reset error state to retry rendering
    this.setState({ hasError: false, error: null, errorInfo: null })
  }

  render() {
    if (this.state.hasError) {
      // Fallback UI with mental health-focused design
      return (
        <div className="min-h-screen bg-saloGray flex items-center justify-center">
          <div className="max-w-md mx-auto text-center space-y-6 p-6">
            <div className="space-y-4">
              <div className="text-6xl">🌱</div>
              <h2 className="text-2xl font-semibold text-slate-900">
                Something went wrong
              </h2>
              <p className="text-slate-600">
                We encountered an unexpected issue. Don't worry - your data is safe, 
                and this doesn't affect your progress.
              </p>
            </div>
            
            <div className="space-y-3">
              <button
                onClick={this.handleRetry}
                className="w-full rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                Try Again
              </button>
              
              <button
                onClick={() => window.location.href = '/'}
                className="w-full rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-900 transition hover:border-slate-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                Return to Home
              </button>
            </div>
            
            <p className="text-xs text-slate-500">
              If this problem persists, please contact support.
            </p>
            
            {/* Development error details */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="text-left text-xs text-slate-500 mt-4">
                <summary className="cursor-pointer">Error Details (Development)</summary>
                <pre className="mt-2 p-2 bg-slate-100 rounded text-xs overflow-auto">
                  {this.state.error.toString()}
                  {this.state.errorInfo.componentStack}
                </pre>
              </details>
            )}
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary