// Storage keys
const STORAGE_KEYS = {
  TOKENS: 'saloMind_auth_tokens',
  USER: 'saloMind_user_data',
  USER_ID: 'saloMind_user_id',
  FORM_DATA: 'saloMind_form_data'
}

// Helper function to safely parse JSON
function safeJsonParse(jsonString) {
  try {
    return JSON.parse(jsonString)
  } catch {
    return null
  }
}

// Helper function to safely stringify JSON
function safeJsonStringify(data) {
  try {
    return JSON.stringify(data)
  } catch {
    return null
  }
}

// Storage service for managing authentication data
class StorageService {
  // Token management - supports both JWT and multi-token formats
  static setTokens(tokens) {
    // JWT token format: string
    if (typeof tokens === 'string') {
      try {
        localStorage.setItem(STORAGE_KEYS.TOKENS, JSON.stringify({ jwt: tokens }))
      } catch (error) {
        console.error('Failed to store JWT token:', error)
        throw new Error('Failed to store authentication token')
      }
      return
    }
    
    // Multi-token format: {access-token, client, uid}
    if (!tokens || !tokens['access-token'] || !tokens.client || !tokens.uid) {
      throw new Error('Valid tokens object is required')
    }
    
    const tokensJson = safeJsonStringify(tokens)
    if (!tokensJson) {
      throw new Error('Failed to serialize tokens')
    }
    
    try {
      localStorage.setItem(STORAGE_KEYS.TOKENS, tokensJson)
    } catch (error) {
      console.error('Failed to store tokens:', error)
      throw new Error('Failed to store authentication tokens')
    }
  }

  static getTokens() {
    try {
      const tokensJson = localStorage.getItem(STORAGE_KEYS.TOKENS)
      if (!tokensJson) {
        return null
      }
      
      return safeJsonParse(tokensJson)
    } catch (error) {
      console.error('Failed to retrieve tokens:', error)
      return null
    }
  }

  static removeTokens() {
    try {
      localStorage.removeItem(STORAGE_KEYS.TOKENS)
    } catch (error) {
      console.error('Failed to remove tokens:', error)
    }
  }

  // User data management
  static setUser(user) {
    if (!user) {
      throw new Error('User data is required')
    }
    
    const userJson = safeJsonStringify(user)
    if (!userJson) {
      throw new Error('Failed to serialize user data')
    }
    
    try {
      localStorage.setItem(STORAGE_KEYS.USER, userJson)
    } catch (error) {
      console.error('Failed to store user data:', error)
      throw new Error('Failed to store user data')
    }
  }

  static getUser() {
    try {
      const userJson = localStorage.getItem(STORAGE_KEYS.USER)
      if (!userJson) {
        return null
      }
      
      return safeJsonParse(userJson)
    } catch (error) {
      console.error('Failed to retrieve user data:', error)
      return null
    }
  }

  static removeUser() {
    try {
      localStorage.removeItem(STORAGE_KEYS.USER)
    } catch (error) {
      console.error('Failed to remove user data:', error)
    }
  }

  // Clear all authentication data
  static clearAuth() {
    this.removeTokens()
    this.removeUser()
  }

  // Check if user is authenticated (has valid tokens and user data)
  static isAuthenticated() {
    const tokens = this.getTokens()
    const user = this.getUser()
    
    // Check for JWT token format
    if (tokens && tokens.jwt && user && user.id && user.email) {
      return true
    }
    
    // Check for multi-token format
    return !!(tokens && tokens['access-token'] && tokens.client && tokens.uid && 
              user && user.id && user.email)
  }

  // Get authentication data
  static getAuthData() {
    return {
      tokens: this.getTokens(),
      user: this.getUser()
    }
  }

  // User ID management for saloMind stress tracking
  static setUserId(userId) {
    if (!userId || !userId.trim()) {
      throw new Error('Valid user ID is required')
    }
    
    try {
      localStorage.setItem(STORAGE_KEYS.USER_ID, userId.trim())
    } catch (error) {
      console.error('Failed to store user ID:', error)
      throw new Error('Failed to store user ID')
    }
  }

  static getUserId() {
    try {
      return localStorage.getItem(STORAGE_KEYS.USER_ID)
    } catch (error) {
      console.error('Failed to retrieve user ID:', error)
      return null
    }
  }

  static removeUserId() {
    try {
      localStorage.removeItem(STORAGE_KEYS.USER_ID)
    } catch (error) {
      console.error('Failed to remove user ID:', error)
    }
  }

  // Temporary form data storage for multi-step form
  static saveFormData(data) {
    if (!data || typeof data !== 'object') {
      throw new Error('Valid form data object is required')
    }
    
    const formDataJson = safeJsonStringify(data)
    if (!formDataJson) {
      throw new Error('Failed to serialize form data')
    }
    
    try {
      localStorage.setItem(STORAGE_KEYS.FORM_DATA, formDataJson)
    } catch (error) {
      console.error('Failed to store form data:', error)
      throw new Error('Failed to store form data')
    }
  }

  static getFormData() {
    try {
      const formDataJson = localStorage.getItem(STORAGE_KEYS.FORM_DATA)
      if (!formDataJson) {
        return {}
      }
      
      return safeJsonParse(formDataJson) || {}
    } catch (error) {
      console.error('Failed to retrieve form data:', error)
      return {}
    }
  }

  static clearFormData() {
    try {
      localStorage.removeItem(STORAGE_KEYS.FORM_DATA)
    } catch (error) {
      console.error('Failed to clear form data:', error)
    }
  }
}

export default StorageService;