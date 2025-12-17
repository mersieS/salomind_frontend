import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ProtectedRoute } from '../components/ProtectedRoute'
import { SignUpForm } from '../components/auth/SignUpForm'
import { SignInForm } from '../components/auth/SignInForm'
import { Dashboard } from '../components/Dashboard'
import { StressDashboard } from '../components/StressDashboard'
import { AvailabilityChecker } from '../components/AvailabilityChecker'
import StressRecordForm from '../components/StressRecordForm'
import StressRecommendationPage from '../components/StressRecommendationPage'
import StressRecommendationDemo from '../components/StressRecommendationDemo'
import { UserProvider } from '../contexts/UserContext'
import { FormProvider } from '../contexts/FormContext'
import ErrorBoundary from '../components/ErrorBoundary'
import App from '../App'

function SignInPage() {
  return <SignInForm />
}

function SignUpPage() {
  return <SignUpForm />
}



// Component to handle authenticated user redirects
function AuthenticatedRedirect({ children }) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-saloGray flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mx-auto"></div>
          <p className="text-slate-600">Yükleniyor...</p>
        </div>
      </div>
    )
  }

  // If user is already authenticated, redirect to availability checker
  if (isAuthenticated) {
    return <Navigate to="/app" replace />
  }

  return children
}

export function AppRouter() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
        {/* Landing page - show to unauthenticated users */}
        <Route 
          path="/" 
          element={
            <AuthenticatedRedirect>
              <App />
            </AuthenticatedRedirect>
          } 
        />
        
        {/* Authentication routes */}
        <Route 
          path="/signin" 
          element={
            <AuthenticatedRedirect>
              <SignInPage />
            </AuthenticatedRedirect>
          } 
        />
        <Route 
          path="/signup" 
          element={
            <AuthenticatedRedirect>
              <SignUpPage />
            </AuthenticatedRedirect>
          } 
        />
        
        {/* Protected routes */}
        <Route 
          path="/app" 
          element={
            <ProtectedRoute>
              <ErrorBoundary>
                <UserProvider>
                  <AvailabilityChecker />
                </UserProvider>
              </ErrorBoundary>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <ErrorBoundary>
                <UserProvider>
                  <Dashboard />
                </UserProvider>
              </ErrorBoundary>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/stress-dashboard" 
          element={
            <ProtectedRoute>
              <ErrorBoundary>
                <UserProvider>
                  <StressDashboard />
                </UserProvider>
              </ErrorBoundary>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/stress-form" 
          element={
            <ProtectedRoute>
              <ErrorBoundary>
                <UserProvider>
                  <FormProvider>
                    <StressRecordForm />
                  </FormProvider>
                </UserProvider>
              </ErrorBoundary>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/stress-recommendation" 
          element={
            <ProtectedRoute>
              <ErrorBoundary>
                <UserProvider>
                  <StressRecommendationPage />
                </UserProvider>
              </ErrorBoundary>
            </ProtectedRoute>
          } 
        />
        
        {/* Demo route - for testing */}
        <Route 
          path="/demo" 
          element={<StressRecommendationDemo />} 
        />
        
        {/* Catch all route - redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  )
}