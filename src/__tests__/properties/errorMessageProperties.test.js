/**
 * Property-based tests for error message display
 * **Feature: user-authentication, Property 4: Error message display**
 */

import fc from 'fast-check'
import { authService } from '../../services/authService'

// Mock fetch globally for these tests
global.fetch = jest.fn()

describe('Error Message Properties', () => {
  beforeEach(() => {
    fetch.mockClear()
  })

  describe('Property 4: Error message display', () => {
    /**
     * **Feature: user-authentication, Property 4: Error message display**
     * **Validates: Requirements 1.5, 2.4**
     * 
     * For any failed authentication request, the system should display the error message 
     * returned from the server
     */
    
    test('server error messages are properly propagated for sign up', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }),
        fc.constantFrom(400, 401, 403, 422, 500), // Common error status codes
        fc.string({ minLength: 1, maxLength: 200 }), // Error message
        async (email, password, statusCode, errorMessage) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock error response with message
          fetch.mockResolvedValueOnce({
            ok: false,
            status: statusCode,
            statusText: 'Error',
            json: async () => ({ message: errorMessage })
          })

          const credentials = {
            email,
            password,
            password_confirmation: password
          }

          // Should throw an error with the server's message
          await expect(authService.signUp(credentials)).rejects.toThrow(errorMessage)
        }
      ), { numRuns: 100 })
    })

    test('server error messages are properly propagated for sign in', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }),
        fc.constantFrom(400, 401, 403, 422, 500), // Common error status codes
        fc.string({ minLength: 1, maxLength: 200 }), // Error message
        async (email, password, statusCode, errorMessage) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock error response with message
          fetch.mockResolvedValueOnce({
            ok: false,
            status: statusCode,
            statusText: 'Error',
            json: async () => ({ message: errorMessage })
          })

          const credentials = { email, password }

          // Should throw an error with the server's message
          await expect(authService.signIn(credentials)).rejects.toThrow(errorMessage)
        }
      ), { numRuns: 100 })
    })

    test('alternative error field formats are handled correctly', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }).filter(p => p.trim().length >= 8), // Valid password
        fc.constantFrom(400, 401, 403, 422, 500),
        fc.string({ minLength: 1, maxLength: 200 }),
        fc.constantFrom('error', 'errors', 'detail', 'details'), // Different error field names
        async (email, password, statusCode, errorMessage, errorField) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock error response with different error field names
          const errorResponse = {}
          errorResponse[errorField] = errorMessage
          
          fetch.mockResolvedValueOnce({
            ok: false,
            status: statusCode,
            statusText: 'Error',
            json: async () => errorResponse
          })

          const credentials = {
            email,
            password,
            password_confirmation: password
          }

          // Should throw an error with the server's message
          await expect(authService.signUp(credentials)).rejects.toThrow(errorMessage)
        }
      ), { numRuns: 100 })
    })

    test('malformed error responses fall back to HTTP status', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }).filter(p => p.trim().length >= 8), // Valid password
        fc.constantFrom(400, 401, 403, 422, 500),
        fc.string({ minLength: 1, maxLength: 50 }), // Status text
        fc.oneof(
          // Invalid JSON
          fc.constant('invalid json'),
          // Empty response
          fc.constant(''),
          // Non-object response
          fc.constant('[]'),
          // Object without error fields
          fc.constant('{"data": "some data"}')
        ),
        async (email, password, statusCode, statusText, invalidResponse) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock error response that will fail JSON parsing or has no error message
          fetch.mockResolvedValueOnce({
            ok: false,
            status: statusCode,
            statusText: statusText,
            json: async () => {
              if (invalidResponse === 'invalid json') {
                throw new Error('Invalid JSON')
              }
              return JSON.parse(invalidResponse)
            }
          })

          const credentials = {
            email,
            password,
            password_confirmation: password
          }

          // Should throw an error with HTTP status fallback
          const expectedError = `HTTP ${statusCode}: ${statusText}`
          await expect(authService.signUp(credentials)).rejects.toThrow(expectedError)
        }
      ), { numRuns: 100 })
    })

    test('network errors are properly handled', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }).filter(p => p.trim().length >= 8), // Valid password
        fc.constantFrom(
          'Failed to fetch',
          'Network request failed',
          'TypeError: fetch failed'
        ), // Common network error messages
        async (email, password, networkError) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock network error
          fetch.mockRejectedValueOnce(new TypeError(networkError))

          const credentials = {
            email,
            password,
            password_confirmation: password
          }

          // Should throw a network error message
          await expect(authService.signUp(credentials)).rejects.toThrow('Network error: Unable to connect to server')
        }
      ), { numRuns: 100 })
    })

    test('error message consistency across authentication methods', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }).filter(p => p.trim().length >= 8), // Valid password
        fc.constantFrom(400, 401, 403, 422, 500),
        fc.string({ minLength: 1, maxLength: 200 }).filter(msg => msg.trim().length > 0), // Non-empty error message
        async (email, password, statusCode, errorMessage) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock the same error response for both sign up and sign in
          const mockErrorResponse = {
            ok: false,
            status: statusCode,
            statusText: 'Error',
            json: async () => ({ message: errorMessage })
          }

          // Test sign up
          fetch.mockResolvedValueOnce(mockErrorResponse)
          const signUpCredentials = {
            email,
            password,
            password_confirmation: password
          }
          
          let signUpError
          try {
            await authService.signUp(signUpCredentials)
          } catch (error) {
            signUpError = error.message
          }

          // Test sign in with same error
          fetch.mockResolvedValueOnce(mockErrorResponse)
          const signInCredentials = { email, password }
          
          let signInError
          try {
            await authService.signIn(signInCredentials)
          } catch (error) {
            signInError = error.message
          }

          // Both should produce the same error message
          expect(signUpError).toBe(errorMessage)
          expect(signInError).toBe(errorMessage)
          expect(signUpError).toBe(signInError)
        }
      ), { numRuns: 100 })
    })

    test('empty or whitespace error messages are handled gracefully', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }).filter(p => p.trim().length >= 8), // Valid password
        fc.constantFrom(400, 401, 403, 422, 500),
        fc.string({ minLength: 1, maxLength: 50 }),
        fc.oneof(
          fc.constant(''),
          fc.constant('   '),
          fc.constant('\t\n'),
          fc.constant(null),
          fc.constant(undefined)
        ),
        async (email, password, statusCode, statusText, emptyMessage) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock error response with empty/null message
          fetch.mockResolvedValueOnce({
            ok: false,
            status: statusCode,
            statusText: statusText,
            json: async () => ({ message: emptyMessage })
          })

          const credentials = {
            email,
            password,
            password_confirmation: password
          }

          // Should fall back to HTTP status when message is empty/null
          const expectedError = `HTTP ${statusCode}: ${statusText}`
          await expect(authService.signUp(credentials)).rejects.toThrow(expectedError)
        }
      ), { numRuns: 100 })
    })
  })
})