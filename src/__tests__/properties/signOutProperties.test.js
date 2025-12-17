/**
 * Property-based tests for sign out functionality
 * **Feature: user-authentication, Property 6: Sign out request with authorization**
 */

import fc from 'fast-check'
import { authService } from '../../services/authService'

// Mock fetch globally for these tests
global.fetch = jest.fn()

describe('Sign Out Properties', () => {
  beforeEach(() => {
    fetch.mockClear()
  })

  describe('Property 6: Sign out request with authorization', () => {
    /**
     * **Feature: user-authentication, Property 6: Sign out request with authorization**
     * **Validates: Requirements 3.1**
     * 
     * For any authenticated user clicking sign out, the system should send a DELETE request 
     * to /api/v1/auth/sign_out with the proper authorization header containing the user's token
     */
    
    test('sign out sends DELETE request with authorization header', async () => {
      await fc.assert(fc.asyncProperty(
        fc.string({ minLength: 10, maxLength: 200 }), // JWT-like token
        async (token) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock successful response (204 No Content)
          fetch.mockResolvedValueOnce({
            ok: true,
            status: 204
          })

          // Call sign out with the token
          await authService.signOut(token)

          // Verify fetch was called with correct parameters
          expect(fetch).toHaveBeenCalledWith(
            'http://localhost:3000/api/v1/auth/sign_out',
            {
              method: 'DELETE',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              }
            }
          )
          
          // Verify it was called exactly once
          expect(fetch).toHaveBeenCalledTimes(1)
        }
      ), { numRuns: 100 })
    })

    test('sign out fails when no token provided', async () => {
      await fc.assert(fc.asyncProperty(
        fc.constantFrom(null, undefined, ''), // Invalid tokens
        async (invalidToken) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()

          // Expect the function to throw an error
          await expect(authService.signOut(invalidToken)).rejects.toThrow('No authentication token provided')
          
          // Verify fetch was not called
          expect(fetch).not.toHaveBeenCalled()
        }
      ), { numRuns: 100 })
    })
  })
})