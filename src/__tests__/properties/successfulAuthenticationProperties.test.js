/**
 * Property-based tests for successful authentication flow
 * **Feature: user-authentication, Property 2: Successful authentication flow**
 */

import fc from 'fast-check'
import { authService } from '../../services/authService'

// Mock fetch globally for these tests
global.fetch = jest.fn()

describe('Successful Authentication Properties', () => {
  beforeEach(() => {
    fetch.mockClear()
  })

  describe('Property 2: Successful authentication flow', () => {
    /**
     * **Feature: user-authentication, Property 2: Successful authentication flow**
     * **Validates: Requirements 1.2, 2.2**
     * 
     * For any successful authentication response, the system should store the received token 
     * and redirect the user to the dashboard
     */
    
    test('successful sign up returns token and user data', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }),
        fc.integer({ min: 1, max: 999999 }),
        fc.string({ minLength: 10, maxLength: 200 }), // JWT-like token
        async (email, password, userId, token) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock successful response
          const mockResponse = {
            user: { id: userId, email },
            token
          }
          
          fetch.mockResolvedValueOnce({
            ok: true,
            status: 201,
            json: async () => mockResponse
          })

          const credentials = {
            email,
            password,
            password_confirmation: password
          }

          const response = await authService.signUp(credentials)

          // Verify the response structure and content
          expect(response).toHaveProperty('user')
          expect(response).toHaveProperty('token')
          expect(response.user).toEqual({ id: userId, email })
          expect(response.token).toBe(token)
          
          // Verify fetch was called correctly
          expect(fetch).toHaveBeenCalledTimes(1)
        }
      ), { numRuns: 100 })
    })

    test('successful sign in returns token and user data', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }),
        fc.integer({ min: 1, max: 999999 }),
        fc.string({ minLength: 10, maxLength: 200 }), // JWT-like token
        async (email, password, userId, token) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock successful response
          const mockResponse = {
            user: { id: userId, email },
            token
          }
          
          fetch.mockResolvedValueOnce({
            ok: true,
            status: 200,
            json: async () => mockResponse
          })

          const credentials = { email, password }

          const response = await authService.signIn(credentials)

          // Verify the response structure and content
          expect(response).toHaveProperty('user')
          expect(response).toHaveProperty('token')
          expect(response.user).toEqual({ id: userId, email })
          expect(response.token).toBe(token)
          
          // Verify fetch was called correctly
          expect(fetch).toHaveBeenCalledTimes(1)
        }
      ), { numRuns: 100 })
    })

    test('authentication response validation rejects invalid responses', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }),
        fc.oneof(
          // Missing user
          fc.record({ token: fc.string({ minLength: 10, maxLength: 200 }) }),
          // Missing token
          fc.record({ user: fc.record({ id: fc.integer({ min: 1, max: 999999 }), email: fc.emailAddress() }) }),
          // Empty response
          fc.constant({}),
          // Null response
          fc.constant(null)
        ),
        async (email, password, invalidResponse) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock invalid response
          fetch.mockResolvedValueOnce({
            ok: true,
            status: 200,
            json: async () => invalidResponse
          })

          const credentials = {
            email,
            password,
            password_confirmation: password
          }

          // Should throw an error for invalid response structure
          await expect(authService.signUp(credentials)).rejects.toThrow('Invalid response from server')
          
          // Verify fetch was called
          expect(fetch).toHaveBeenCalledTimes(1)
        }
      ), { numRuns: 100 })
    })

    test('authentication preserves user data integrity', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }),
        fc.record({
          id: fc.integer({ min: 1, max: 999999 }),
          email: fc.emailAddress(),
          // Additional user properties that might be returned
          name: fc.option(fc.string({ minLength: 1, maxLength: 100 }), { nil: undefined }),
          created_at: fc.option(fc.date().map(d => d.toISOString()), { nil: undefined })
        }),
        fc.string({ minLength: 10, maxLength: 200 }), // JWT-like token
        async (inputEmail, password, userData, token) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock successful response with additional user data
          const mockResponse = {
            user: userData,
            token
          }
          
          fetch.mockResolvedValueOnce({
            ok: true,
            status: 201,
            json: async () => mockResponse
          })

          const credentials = {
            email: inputEmail,
            password,
            password_confirmation: password
          }

          const response = await authService.signUp(credentials)

          // Verify all user data is preserved exactly as returned from server
          expect(response.user).toEqual(userData)
          expect(response.token).toBe(token)
          
          // Verify the response maintains the exact structure
          expect(Object.keys(response)).toEqual(['user', 'token'])
        }
      ), { numRuns: 100 })
    })

    test('successful authentication handles different HTTP status codes', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }),
        fc.integer({ min: 1, max: 999999 }),
        fc.string({ minLength: 10, maxLength: 200 }),
        fc.constantFrom(200, 201), // Valid success status codes
        async (email, password, userId, token, statusCode) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock successful response with different status codes
          const mockResponse = {
            user: { id: userId, email },
            token
          }
          
          fetch.mockResolvedValueOnce({
            ok: true,
            status: statusCode,
            json: async () => mockResponse
          })

          const credentials = {
            email,
            password,
            password_confirmation: password
          }

          const response = await authService.signUp(credentials)

          // Should succeed regardless of specific success status code
          expect(response).toHaveProperty('user')
          expect(response).toHaveProperty('token')
          expect(response.user).toEqual({ id: userId, email })
          expect(response.token).toBe(token)
        }
      ), { numRuns: 100 })
    })
  })
})