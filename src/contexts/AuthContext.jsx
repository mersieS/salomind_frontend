import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { authService } from '../services/authService'
import StorageService from '../services/storageService'

// Authentication state interface
const initialState = {
  user: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: true,
  error: null
}

// Action types
const AUTH_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_USER: 'SET_USER',
  SET_ERROR: 'SET_ERROR',
  CLEAR_AUTH: 'CLEAR_AUTH',
  CLEAR_ERROR: 'CLEAR_ERROR'
}

// Reducer function
function authReducer(state, action) {
  switch (action.type) {
    case AUTH_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
        error: null
      }
    case AUTH_ACTIONS.SET_USER:
      return {
        ...state,
        user: action.payload.user,
        tokens: action.payload.tokens,
        isAuthenticated: true,
        isLoading: false,
        error: null
      }
    case AUTH_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false
      }
    case AUTH_ACTIONS.CLEAR_AUTH:
      return {
        ...state,
        user: null,
        tokens: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      }
    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null
      }
    default:
      return state
  }
}

// Create context
const AuthContext = createContext()

// Custom hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

// AuthProvider component
export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // Initialize authentication state on mount
  useEffect(() => {
    initializeAuth()
  }, [])

  const initializeAuth = async () => {
    try {
      const tokens = StorageService.getTokens()
      const user = StorageService.getUser()
      
      if (tokens && user) {
        // JWT token formatı için basit validation - token ve user varsa authenticated say
        if (tokens.jwt) {
          dispatch({
            type: AUTH_ACTIONS.SET_USER,
            payload: { user, tokens }
          })
        } 
        // Multi-token formatı için server validation
        else if (tokens['access-token'] && tokens.client && tokens.uid) {
          try {
            const response = await authService.validateToken(tokens)
            const validatedUser = response.data
            
            // Update stored user data with latest from server
            StorageService.setUser(validatedUser)
            
            dispatch({
              type: AUTH_ACTIONS.SET_USER,
              payload: { user: validatedUser, tokens }
            })
          } catch (error) {
            // Token validation failed, clear everything
            console.warn('Token validation failed:', error)
            StorageService.clearAuth()
            dispatch({ type: AUTH_ACTIONS.CLEAR_AUTH })
          }
        } else {
          // Invalid token format
          StorageService.clearAuth()
          dispatch({ type: AUTH_ACTIONS.CLEAR_AUTH })
        }
      } else {
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false })
      }
    } catch (error) {
      console.error('Error initializing auth:', error)
      StorageService.clearAuth()
      dispatch({ type: AUTH_ACTIONS.CLEAR_AUTH })
    }
  }

  const signUp = async (credentials) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true })
      dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR })
      
      console.log('SignUp attempt with credentials:', { email: credentials.email }) // Debug için
      
      const response = await authService.signUp(credentials)
      
      console.log('SignUp successful:', response) // Debug için
      
      // Sign up başarılı olduktan sonra otomatik olarak sign in yap
      try {
        console.log('Auto sign in after signup...')
        const signInResponse = await authService.signIn({
          email: credentials.email,
          password: credentials.password
        })
        
        console.log('Auto sign in successful:', signInResponse)
        
        // Backend'in gerçek response formatı: { user: {...}, token: "..." }
        // Store JWT token and user data from sign in
        StorageService.setTokens(signInResponse.token)
        StorageService.setUser(signInResponse.user)
        
        dispatch({
          type: AUTH_ACTIONS.SET_USER,
          payload: { user: signInResponse.user, tokens: { jwt: signInResponse.token } }
        })
        
        return signInResponse
      } catch (signInError) {
        console.error('Auto sign in failed:', signInError)
        
        // Sign up başarılı ama sign in başarısız - sadece user data'yı store et
        StorageService.setUser(response.user)
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false })
        
        // Sign in hatası olsa bile sign up başarılı olduğu için response'u döndür
        return response
      }
    } catch (error) {
      console.error('SignUp error details:', error) // Debug için tam hatayı logla
      
      const errorMessage = error.message || 'Kayıt işlemi başarısız oldu'
      
      dispatch({
        type: AUTH_ACTIONS.SET_ERROR,
        payload: errorMessage
      })
      throw error
    }
  }

  const signIn = async (credentials) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true })
      dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR })
      
      const response = await authService.signIn(credentials)
      
      console.log('SignIn successful:', response) // Debug için
      
      // Backend'in gerçek response formatı: { user: {...}, token: "..." }
      // Store JWT token and user data
      StorageService.setTokens(response.token)
      StorageService.setUser(response.user)
      
      dispatch({
        type: AUTH_ACTIONS.SET_USER,
        payload: { user: response.user, tokens: { jwt: response.token } }
      })
      
      return response
    } catch (error) {
      dispatch({
        type: AUTH_ACTIONS.SET_ERROR,
        payload: error.message || 'Sign in failed'
      })
      throw error
    }
  }

  const signOut = async () => {
    try {
      // Always clear local storage first
      const tokens = state.tokens
      StorageService.clearAuth()
      dispatch({ type: AUTH_ACTIONS.CLEAR_AUTH })
      
      // Try to notify server, but don't fail if it doesn't work
      if (tokens) {
        try {
          await authService.signOut(tokens)
        } catch (error) {
          console.warn('Server sign out failed, but local sign out completed:', error)
        }
      }
    } catch (error) {
      console.error('Sign out error:', error)
      // Even if there's an error, ensure local state is cleared
      StorageService.clearAuth()
      dispatch({ type: AUTH_ACTIONS.CLEAR_AUTH })
    }
  }

  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR })
  }

  const value = {
    ...state,
    signUp,
    signIn,
    signOut,
    clearError
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}