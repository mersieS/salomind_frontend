// API Service for saloMind stress tracking functionality
// Base configuration for backend communication

class ApiService {
  static baseURL = '/api/v1';
  
  // Helper method to handle API responses
  static async handleResponse(response) {
    if (!response.ok) {
      let errorMessage = 'An error occurred';
      
      try {
        const errorData = await response.json();
        console.error('API Error Response:', errorData);
        
        if (errorData.errors) {
          if (typeof errorData.errors === 'object' && !Array.isArray(errorData.errors)) {
            const errorMessages = Object.entries(errorData.errors)
              .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
              .join('; ');
            errorMessage = errorMessages;
          } else if (Array.isArray(errorData.errors)) {
            errorMessage = errorData.errors.join('; ');
          } else {
            errorMessage = errorData.errors;
          }
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else {
          errorMessage = `HTTP ${response.status}: ${JSON.stringify(errorData)}`;
        }
      } catch (parseError) {
        console.error('Error parsing response:', parseError);
        errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      }
      
      throw new Error(errorMessage);
    }
    
    // Handle 204 No Content responses
    if (response.status === 204) {
      return null;
    }
    
    return response.json();
  }
  
  // Helper method to make API requests
  static async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    };
    
    console.log('API Request:', { url, method: config.method, body: config.body });
    
    try {
      const response = await fetch(url, config);
      console.log('API Response Status:', response.status, response.statusText);
      return this.handleResponse(response);
    } catch (error) {
      console.error('API Request Failed:', error);
      
      // Handle network errors
      if (error.name === 'TypeError' || error.message.includes('fetch') || error.message.includes('Network request failed')) {
        throw new Error(`Network error: Unable to connect to server (${url}). Original error: ${error.message}`);
      }
      throw error;
    }
  }
  
  /**
   * Check if user can create stress record today
   * @param {string} userId - User identifier
   * @returns {Promise<{can_create_today: boolean}>}
   */
  static async checkAvailability(userId) {
    if (!userId || !userId.trim()) {
      throw new Error('User ID is required');
    }
    
    const response = await this.makeRequest(`/stress_records/availability/${userId}`, {
      method: 'GET'
    });
    
    if (!response || typeof response.can_create_today !== 'boolean') {
      throw new Error('Invalid response from availability check');
    }
    
    return response;
  }
  
  /**
   * Submit new stress record
   * @param {Object} payload - Stress record data
   * @returns {Promise<{stress_score: number, stress_level: string, recommendation: string}>}
   */
  static async createStressRecord(payload) {
    if (!payload || !payload.user_id) {
      throw new Error('Valid stress record data with user_id is required');
    }
    
    // Validate required fields according to StressRecord model
    const requiredFields = [
      'user_id', 'mood', 'stress_feeling', 'heart_rate', 
      'physical_fatigue', 'sleep_hours', 'sleep_quality', 
      'caffeine_intake', 'screen_time'
    ];
    
    for (const field of requiredFields) {
      if (payload[field] === undefined || payload[field] === null) {
        throw new Error(`${field} is required`);
      }
    }

    // Backend'den response geldiği için mock'u kaldırıyoruz
    
    const response = await this.makeRequest('/stress_records', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    
    console.log('ApiService: Raw response from backend:', response);
    
    if (!response || typeof response.stress_score !== 'number' || !response.stress_level) {
      console.error('ApiService: Invalid response format:', response);
      throw new Error('Invalid response from stress record creation');
    }
    
    console.log('ApiService: Response validation passed, returning:', response);
    return response;
  }
  
  /**
   * Get weekly stress data
   * @param {string} userId - User identifier
   * @returns {Promise<Array<StressRecord>>}
   */
  static async getWeeklyData(userId) {
    if (!userId || !userId.trim()) {
      throw new Error('User ID is required');
    }
    
    const response = await this.makeRequest(`/stress_records/weekly/${userId}`, {
      method: 'GET'
    });
    
    if (!response || !Array.isArray(response)) {
      throw new Error('Invalid response from weekly data fetch');
    }
    
    return response;
  }
}

export default ApiService;