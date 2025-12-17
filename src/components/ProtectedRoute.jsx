import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  // Show loading spinner while checking authentication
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

  // TEMPORARY: Skip auth check for development
  // TODO: Remove this when auth is working
  console.log('ProtectedRoute: Skipping auth check for development')
  
  // Redirect to sign in if not authenticated
  // if (!isAuthenticated) {
  //   return <Navigate to="/signin" state={{ from: location }} replace />
  // }

  return children
}