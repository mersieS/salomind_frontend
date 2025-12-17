/**
 * Property-based tests for session management
 * **Feature: user-authentication, Property 11: Token persistence and session management**
 */

import fc from 'fast-check'
import StorageService from '../../services/storageService'

// Mock localStorage for these tests
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn()
}

// Override the global localStorage
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
  writable: true
})

describe('Session Management Properties', () => {
  beforeEach(() => {
    // Reset all mocks before each test
    mockLocalStorage.getItem.mockClear()
    mockLocalStorage.setItem.mockClear()
    mockLocalStorage.removeItem.mockClear()
    mockLocalStorage.clear.mockClear()
  })

  describe('Property 11: Token persistence and session management', () => {
    /**
     * **Feature: user-authentication, Property 11: Token persistence and session management**
     * **Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5**
     * 
     * For any authentication event (successful login, page refresh, app return), 
     * the system should properly store tokens in browser storage, check for valid 
     * stored tokens, and maintain or restore authentication state accordingly
     */

    test('token storage and retrieval works correctly', async () => {
      await fc.assert(fc.property(
        fc.string({ minLength: 10, maxLength: 200 }), // JWT-like token
        (token) => {
          // Reset mocks for each iteration
          mockLocalStorage.getItem.mockClear()
          mockLocalStorage.setItem.mockClear()

          // Test token storage
          StorageService.setTokens(token)
          
          // Verify setItem was called with correct parameters
          expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
            'saloMind_auth_token',
            token
          )
          expect(mockLocalStorage.setItem).toHaveBeenCalledTimes(1)

          // Mock the return value for getItem
          mockLocalStorage.getItem.mockReturnValue(token)

          // Test token retrieval
          const retrievedToken = StorageService.getTokens()
          
          // Verify getItem was called with correct key
          expect(mockLocalStorage.getItem).toHaveBeenCalledWith('saloMind_auth_token')
          expect(retrievedToken).toBe(token)
        }
      ), { numRuns: 100 })
    })

    test('user data storage and retrieval works correctly', async () => {
      await fc.assert(fc.property(
        fc.record({
          id: fc.integer({ min: 1, max: 999999 }),
          email: fc.emailAddress()
        }),
        (user) => {
          // Reset mocks for each iteration
          mockLocalStorage.getItem.mockClear()
          mockLocalStorage.setItem.mockClear()

          // Test user data storage
          StorageService.setUser(user)
          
          // Verify setItem was called with correct parameters
          expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
            'saloMind_user_data',
            JSON.stringify(user)
          )
          expect(mockLocalStorage.setItem).toHaveBeenCalledTimes(1)

          // Mock the return value for getItem
          mockLocalStorage.getItem.mockReturnValue(JSON.stringify(user))

          // Test user data retrieval
          const retrievedUser = StorageService.getUser()
          
          // Verify getItem was called with correct key
          expect(mockLocalStorage.getItem).toHaveBeenCalledWith('saloMind_user_data')
          expect(retrievedUser).toEqual(user)
        }
      ), { numRuns: 100 })
    })

    test('authentication state checking works correctly', async () => {
      await fc.assert(fc.property(
        fc.record({
          token: fc.option(fc.string({ minLength: 10, maxLength: 200 }), { nil: null }),
          user: fc.option(fc.record({
            id: fc.integer({ min: 1, max: 999999 }),
            email: fc.emailAddress()
          }), { nil: null })
        }),
        ({ token, user }) => {
          // Reset mocks for each iteration
          mockLocalStorage.getItem.mockClear()

          // Mock localStorage responses
          mockLocalStorage.getItem.mockImplementation((key) => {
            if (key === 'saloMind_auth_token') {
              return token
            }
            if (key === 'saloMind_user_data') {
              return user ? JSON.stringify(user) : null
            }
            return null
          })

          // Test authentication state checking
          const isAuthenticated = StorageService.isAuthenticated()
          
          // Should be authenticated only if both token and user exist and user has required fields
          const expectedAuthenticated = !!(
            token && 
            user && 
            user.id && 
            user.email
          )
          
          expect(isAuthenticated).toBe(expectedAuthenticated)
        }
      ), { numRuns: 100 })
    })

    test('clearing authentication data works correctly', async () => {
      await fc.assert(fc.property(
        fc.constant(null), // No input needed for this test
        () => {
          // Reset mocks for each iteration
          mockLocalStorage.removeItem.mockClear()

          // Test clearing authentication data
          StorageService.clearAuth()
          
          // Verify both token and user data are removed
          expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('saloMind_auth_token')
          expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('saloMind_user_data')
          expect(mockLocalStorage.removeItem).toHaveBeenCalledTimes(2)
        }
      ), { numRuns: 100 })
    })

    test('getting authentication data returns correct structure', async () => {
      await fc.assert(fc.property(
        fc.record({
          token: fc.option(fc.string({ minLength: 10, maxLength: 200 }), { nil: null }),
          user: fc.option(fc.record({
            id: fc.integer({ min: 1, max: 999999 }),
            email: fc.emailAddress()
          }), { nil: null })
        }),
        ({ token, user }) => {
          // Reset mocks for each iteration
          mockLocalStorage.getItem.mockClear()

          // Mock localStorage responses
          mockLocalStorage.getItem.mockImplementation((key) => {
            if (key === 'saloMind_auth_token') {
              return token
            }
            if (key === 'saloMind_user_data') {
              return user ? JSON.stringify(user) : null
            }
            return null
          })

          // Test getting authentication data
          const authData = StorageService.getAuthData()
          
          // Verify the structure and content
          expect(authData).toHaveProperty('token')
          expect(authData).toHaveProperty('user')
          expect(authData.token).toBe(token)
          expect(authData.user).toEqual(user)
        }
      ), { numRuns: 100 })
    })

    test('token removal works correctly', async () => {
      await fc.assert(fc.property(
        fc.constant(null), // No input needed for this test
        () => {
          // Reset mocks for each iteration
          mockLocalStorage.removeItem.mockClear()

          // Test token removal
          StorageService.removeTokens()
          
          // Verify removeItem was called with correct key
          expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('saloMind_auth_token')
          expect(mockLocalStorage.removeItem).toHaveBeenCalledTimes(1)
        }
      ), { numRuns: 100 })
    })

    test('user data removal works correctly', async () => {
      await fc.assert(fc.property(
        fc.constant(null), // No input needed for this test
        () => {
          // Reset mocks for each iteration
          mockLocalStorage.removeItem.mockClear()

          // Test user data removal
          StorageService.removeUser()
          
          // Verify removeItem was called with correct key
          expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('saloMind_user_data')
          expect(mockLocalStorage.removeItem).toHaveBeenCalledTimes(1)
        }
      ), { numRuns: 100 })
    })
  })
})