/**
 * Property-based tests for input validation
 * **Feature: user-authentication, Property 3: Input validation prevents submission**
 */

import fc from 'fast-check'
import { authService } from '../../services/authService'

// Mock fetch globally for these tests
global.fetch = jest.fn()

describe('Input Validation Properties', () => {
  beforeEach(() => {
    fetch.mockClear()
  })

  describe('Property 3: Input validation prevents submission', () => {
    /**
     * **Feature: user-authentication, Property 3: Input validation prevents submission**
     * **Validates: Requirements 1.3, 1.4, 2.3**
     * 
     * For any invalid input (mismatched passwords, invalid email format, empty required fields), 
     * the system should prevent form submission and display appropriate validation errors
     */
    
    test('mismatched passwords prevent sign up submission', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }),
        fc.string({ minLength: 8, maxLength: 50 }).filter(confirmPassword => confirmPassword !== undefined),
        async (email, password, passwordConfirmation) => {
          // Ensure passwords are different
          fc.pre(password !== passwordConfirmation)
          
          // Reset fetch mock for each iteration
          fetch.mockClear()

          const credentials = {
            email,
            password,
            password_confirmation: passwordConfirmation
          }

          // Should throw an error for mismatched passwords
          await expect(authService.signUp(credentials)).rejects.toThrow('Passwords do not match')
          
          // Verify fetch was never called (validation prevented submission)
          expect(fetch).not.toHaveBeenCalled()
        }
      ), { numRuns: 100 })
    })

    test('empty email prevents sign up submission', async () => {
      await fc.assert(fc.asyncProperty(
        fc.string({ minLength: 8, maxLength: 50 }),
        async (password) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()

          const credentials = {
            email: '',
            password,
            password_confirmation: password
          }

          // Should throw an error for empty email
          await expect(authService.signUp(credentials)).rejects.toThrow('Email, password, and password confirmation are required')
          
          // Verify fetch was never called (validation prevented submission)
          expect(fetch).not.toHaveBeenCalled()
        }
      ), { numRuns: 100 })
    })

    test('empty password prevents sign up submission', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        async (email) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()

          const credentials = {
            email,
            password: '',
            password_confirmation: ''
          }

          // Should throw an error for empty password
          await expect(authService.signUp(credentials)).rejects.toThrow('Email, password, and password confirmation are required')
          
          // Verify fetch was never called (validation prevented submission)
          expect(fetch).not.toHaveBeenCalled()
        }
      ), { numRuns: 100 })
    })

    test('missing password confirmation prevents sign up submission', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        fc.string({ minLength: 8, maxLength: 50 }),
        async (email, password) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()

          const credentials = {
            email,
            password,
            password_confirmation: ''
          }

          // Should throw an error for missing password confirmation
          await expect(authService.signUp(credentials)).rejects.toThrow('Email, password, and password confirmation are required')
          
          // Verify fetch was never called (validation prevented submission)
          expect(fetch).not.toHaveBeenCalled()
        }
      ), { numRuns: 100 })
    })

    test('empty email prevents sign in submission', async () => {
      await fc.assert(fc.asyncProperty(
        fc.string({ minLength: 8, maxLength: 50 }),
        async (password) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()

          const credentials = {
            email: '',
            password
          }

          // Should throw an error for empty email
          await expect(authService.signIn(credentials)).rejects.toThrow('Email and password are required')
          
          // Verify fetch was never called (validation prevented submission)
          expect(fetch).not.toHaveBeenCalled()
        }
      ), { numRuns: 100 })
    })

    test('empty password prevents sign in submission', async () => {
      await fc.assert(fc.asyncProperty(
        fc.emailAddress(),
        async (email) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()

          const credentials = {
            email,
            password: ''
          }

          // Should throw an error for empty password
          await expect(authService.signIn(credentials)).rejects.toThrow('Email and password are required')
          
          // Verify fetch was never called (validation prevented submission)
          expect(fetch).not.toHaveBeenCalled()
        }
      ), { numRuns: 100 })
    })

    test('whitespace-only fields are treated as empty', async () => {
      await fc.assert(fc.asyncProperty(
        fc.array(fc.constantFrom(' ', '\t', '\n'), { minLength: 1, maxLength: 10 }).map(arr => arr.join('')),
        fc.array(fc.constantFrom(' ', '\t', '\n'), { minLength: 1, maxLength: 10 }).map(arr => arr.join('')),
        async (whitespaceEmail, whitespacePassword) => {
          // Reset fetch mock for each iteration
          fetch.mockClear()

          // Test sign up with whitespace-only fields
          const signUpCredentials = {
            email: whitespaceEmail,
            password: whitespacePassword,
            password_confirmation: whitespacePassword
          }

          // Should throw an error for whitespace-only fields
          await expect(authService.signUp(signUpCredentials)).rejects.toThrow('Email, password, and password confirmation are required')
          
          // Test sign in with whitespace-only fields
          const signInCredentials = {
            email: whitespaceEmail,
            password: whitespacePassword
          }

          await expect(authService.signIn(signInCredentials)).rejects.toThrow('Email and password are required')
          
          // Verify fetch was never called for either case
          expect(fetch).not.toHaveBeenCalled()
        }
      ), { numRuns: 100 })
    })
  })
})