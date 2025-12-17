// Base URL for API requests - use proxy in development
const BASE_URL = ''

// API endpoints
const ENDPOINTS = {
  SIGN_UP: '/api/v1/auth/sign_up',
  SIGN_IN: '/api/v1/auth/sign_in',
  SIGN_OUT: '/api/v1/auth/sign_out',
  VALIDATE_TOKEN: '/api/v1/auth/validate_token'
}

// Helper function to handle API responses
async function handleResponse(response) {
  if (!response.ok) {
    let errorMessage = 'An error occurred'
    
    try {
      const errorData = await response.json()
      console.error('API Error Response:', errorData) // Debug için tam response'u logla
      
      // Helper function to check if a message is empty or whitespace
      const isEmptyMessage = (msg) => !msg || (typeof msg === 'string' && msg.trim() === '')
      
      // Farklı hata formatlarını kontrol et
      if (errorData.errors) {
        // Eğer errors bir object ise (validation errors)
        if (typeof errorData.errors === 'object' && !Array.isArray(errorData.errors)) {
          const errorMessages = Object.entries(errorData.errors)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join('; ')
          errorMessage = isEmptyMessage(errorMessages) ? `HTTP ${response.status}: ${response.statusText}` : errorMessages
        } 
        // Eğer errors bir array ise
        else if (Array.isArray(errorData.errors)) {
          const joinedErrors = errorData.errors.join('; ')
          errorMessage = isEmptyMessage(joinedErrors) ? `HTTP ${response.status}: ${response.statusText}` : joinedErrors
        }
        // Eğer errors bir string ise
        else {
          errorMessage = isEmptyMessage(errorData.errors) ? `HTTP ${response.status}: ${response.statusText}` : errorData.errors
        }
      } else if (errorData.message && !isEmptyMessage(errorData.message)) {
        errorMessage = errorData.message
      } else if (errorData.error && !isEmptyMessage(errorData.error)) {
        errorMessage = errorData.error
      } else if (errorData.detail && !isEmptyMessage(errorData.detail)) {
        errorMessage = errorData.detail
      } else if (errorData.details && !isEmptyMessage(errorData.details)) {
        errorMessage = errorData.details
      } else {
        // Hiçbir bilinen hata formatı yoksa veya tüm mesajlar boşsa, HTTP status'a fallback et
        errorMessage = `HTTP ${response.status}: ${response.statusText}`
      }
    } catch (parseError) {
      console.error('Error parsing response:', parseError)
      errorMessage = `HTTP ${response.status}: ${response.statusText}`
    }
    
    throw new Error(errorMessage)
  }
  
  // Handle 204 No Content responses (like sign out)
  if (response.status === 204) {
    return null
  }
  
  return response.json()
}

// Helper function to make API requests
async function apiRequest(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  }
  
  console.log('API Request:', { url, method: config.method, body: config.body }) // Debug için request'i logla
  
  try {
    const response = await fetch(url, config)
    console.log('API Response Status:', response.status, response.statusText) // Debug için response status'u logla
    return handleResponse(response)
  } catch (error) {
    console.error('API Request Failed:', error) // Debug için hatayı logla
    
    // Handle network errors (TypeError from fetch failures)
    if (error.name === 'TypeError' || error.message.includes('fetch') || error.message.includes('Network request failed')) {
      throw new Error(`Network error: Unable to connect to server (${url}). Original error: ${error.message}`)
    }
    throw error
  }
}

// Authentication service
export const authService = {
  // Sign up a new user
  async signUp(credentials) {
    const { email, password, password_confirmation } = credentials
    
    if (!email || !password || !password_confirmation || 
        !email.trim() || !password.trim() || !password_confirmation.trim()) {
      throw new Error('Email, password, and password confirmation are required')
    }
    
    if (password !== password_confirmation) {
      throw new Error('Passwords do not match')
    }
    
    const response = await apiRequest(ENDPOINTS.SIGN_UP, {
      method: 'POST',
      body: JSON.stringify({
        user: {
          email,
          password,
          password_confirmation
        }
      })
    })
    
    console.log('SignUp API Response:', response) // Debug için response'u logla
    
    // Backend'in gerçek response formatı: { user: {...}, token: "..." }
    if (!response || !response.user) {
      throw new Error('Invalid response from server')
    }
    
    return response
  },

  // Sign in an existing user
  async signIn(credentials) {
    const { email, password } = credentials
    
    if (!email || !password || !email.trim() || !password.trim()) {
      throw new Error('Email and password are required')
    }
    
    const response = await apiRequest(ENDPOINTS.SIGN_IN, {
      method: 'POST',
      body: JSON.stringify({
        user: {
          email,
          password
        }
      })
    })
    
    console.log('SignIn API Response:', response) // Debug için response'u logla
    
    // Backend'in gerçek response formatı: { user: {...}, token: "..." }
    if (!response || !response.user || !response.token) {
      throw new Error('Invalid response from server')
    }
    
    return response
  },

  // Sign out the current user
  async signOut(tokens) {
    if (!tokens || !tokens['access-token'] || !tokens.client || !tokens.uid) {
      throw new Error('Authentication tokens are required')
    }
    
    const response = await apiRequest(ENDPOINTS.SIGN_OUT, {
      method: 'DELETE',
      headers: {
        'access-token': tokens['access-token'],
        'client': tokens.client,
        'uid': tokens.uid
      }
    })
    
    return response
  },

  // Validate authentication token and get user profile
  async validateToken(tokens) {
    if (!tokens || !tokens['access-token'] || !tokens.client || !tokens.uid) {
      throw new Error('Authentication tokens are required')
    }
    
    const response = await apiRequest(ENDPOINTS.VALIDATE_TOKEN, {
      method: 'GET',
      headers: {
        'access-token': tokens['access-token'],
        'client': tokens.client,
        'uid': tokens.uid
      }
    })
    
    if (!response || response.status !== 'success' || !response.data) {
      throw new Error('Invalid response from server')
    }
    
    return response
  }
}