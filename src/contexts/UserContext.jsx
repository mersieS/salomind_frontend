import React, { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'
import StorageService from '../services/storageService'

// Create UserContext
const UserContext = createContext()

// Custom hook to use UserContext
export function useUser() {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}

// UserProvider component for global user state management
export function UserProvider({ children }) {
  const [userId, setUserIdState] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()

  // Initialize user ID from authenticated user or storage
  useEffect(() => {
    if (authLoading) {
      return // Wait for auth to finish loading
    }

    try {
      if (isAuthenticated && user && user.id) {
        // Use authenticated user's ID
        const userIdString = String(user.id)
        StorageService.setUserId(userIdString)
        setUserIdState(userIdString)
        setIsLoading(false)
      } else {
        // Fallback to stored user ID (for cases where auth is not available)
        const storedUserId = StorageService.getUserId()
        if (storedUserId) {
          setUserIdState(storedUserId)
        } else {
          // TEMPORARY: Use test user ID for development
          console.log('Using test user ID for development')
          const testUserId = 'test-mock-user'
          StorageService.setUserId(testUserId)
          setUserIdState(testUserId)
        }
        setIsLoading(false)
      }
    } catch (err) {
      console.error('Error loading user ID:', err)
      setError('Failed to load user data')
      setIsLoading(false)
    }
  }, [isAuthenticated, user, authLoading])

  // Set user ID and persist to storage
  const setUserId = (id) => {
    try {
      if (!id || !id.trim()) {
        throw new Error('Valid user ID is required')
      }
      
      const trimmedId = id.trim()
      StorageService.setUserId(trimmedId)
      setUserIdState(trimmedId)
      setError(null)
    } catch (err) {
      console.error('Error setting user ID:', err)
      setError('Failed to save user ID')
      throw err
    }
  }

  // Clear user ID from state and storage
  const clearUserId = () => {
    try {
      StorageService.removeUserId()
      setUserIdState(null)
      setError(null)
    } catch (err) {
      console.error('Error clearing user ID:', err)
      setError('Failed to clear user data')
    }
  }

  // Clear any errors
  const clearError = () => {
    setError(null)
  }

  const value = {
    userId,
    setUserId,
    clearUserId,
    isLoading,
    error,
    clearError
  }

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  )
}