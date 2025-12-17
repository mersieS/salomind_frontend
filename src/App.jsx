import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import { UserProvider } from './contexts/UserContext'
import { FormProvider } from './contexts/FormContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { SignUpForm } from './components/auth/SignUpForm'
import { SignInForm } from './components/auth/SignInForm'
import { StressDashboard } from './components/StressDashboard'
import { AvailabilityChecker } from './components/AvailabilityChecker'
import StressRecordForm from './components/StressRecordForm'
import StressRecommendationPage from './components/StressRecommendationPage'
import ErrorBoundary from './components/ErrorBoundary'
import LandingPage from './components/LandingPage'
import './App.css'

/**
 * Component to handle authenticated user redirects
 * Implements Requirements 1.2, 1.3 for conditional routing
 */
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

/**
 * Main App Component with integrated routing logic
 * Implements Requirements 1.2, 1.3, 5.4 for routing and global state management
 */
function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          {/* Landing page - show to unauthenticated users */}
          <Route 
            path="/" 
            element={
              <AuthenticatedRedirect>
                <LandingPage />
              </AuthenticatedRedirect>
            } 
          />
          
          {/* Authentication routes */}
          <Route 
            path="/signin" 
            element={
              <AuthenticatedRedirect>
                <SignInForm />
              </AuthenticatedRedirect>
            } 
          />
          <Route 
            path="/signup" 
            element={
              <AuthenticatedRedirect>
                <SignUpForm />
              </AuthenticatedRedirect>
            } 
          />
          
          {/* Protected routes with context providers for global state */}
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
                    <StressDashboard />
                  </UserProvider>
                </ErrorBoundary>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/stress-record/create" 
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
          
          {/* Catch all route - redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App