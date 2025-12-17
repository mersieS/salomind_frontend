/**
 * Property-based tests for authentication system
 * **Feature: user-authentication, Property 1: Authentication request formatting**
 */

import fc from 'fast-check'
import { authService } from '../../services/authService'

// Mock fetch globally for these tests
global.fetch = jest.fn()

describe('Authentication Properties', () => {
  beforeEach(() => {
    fetch.mockClear()
  })

  describe('Property 1: Authentication request formatting', () => {
    /**
     * **Feature: user-authentication, Property 1: Authentication request formatting**
     * **Validates: Requirements 1.1, 2.1**
     * 
     * For any valid user credentials (email, password, password_confirmation for sign up; 
     * email, password for sign in), the system should send correctly formatted POST requests 
     * to the appropriate API endpoints with proper request structure
     */
    
    test('sign up requests are correctly formatted', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }),
        async (email, password) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock successful response
          fetch.mockResolvedValueOnce({
            ok: true,
            status: 201,
            json: async () => ({
              user: { id: 1, email },
              token: 'mock-token'
            })
          })

          const credentials = {
            email,
            password,
            password_confirmation: password
          }

          await authService.signUp(credentials)

          // Verify fetch was called with correct parameters
          expect(fetch).toHaveBeenCalledWith(
            'http://localhost:3000/api/v1/auth/sign_up',
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                user: {
                  email,
                  password,
                  password_confirmation: password
                }
              })
            }
          )
          
          // Verify it was called exactly once
          expect(fetch).toHaveBeenCalledTimes(1)
        }
      ), { numRuns: 100 })
    })

    test('sign in requests are correctly formatted', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }),
        async (email, password) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock successful response
          fetch.mockResolvedValueOnce({
            ok: true,
            status: 200,
            json: async () => ({
              user: { id: 1, email },
              token: 'mock-token'
            })
          })

          const credentials = { email, password }

          await authService.signIn(credentials)

          // Verify fetch was called with correct parameters
          expect(fetch).toHaveBeenCalledWith(
            'http://localhost:3000/api/v1/auth/sign_in',
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                user: {
                  email,
                  password
                }
              })
            }
          )
          
          // Verify it was called exactly once
          expect(fetch).toHaveBeenCalledTimes(1)
        }
      ), { numRuns: 100 })
    })

    test('sign out requests are correctly formatted', async () => {
      await fc.assert(fc.asyncProperty(
        fc.string({ minLength: 10, maxLength: 200 }), // JWT-like token
        async (token) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()
          
          // Mock successful response
          fetch.mockResolvedValueOnce({
            ok: true,
            status: 204
          })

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
  })
})