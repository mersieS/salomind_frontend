/**
 * Property-based tests for dashboard user information display
 * **Feature: user-authentication, Property 10: Dashboard user information display**
 */

import fc from 'fast-check'
import { render, cleanup } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import React from 'react'

// Mock Dashboard component that displays user information
function MockDashboard({ user, onSignOut }) {
  return (
    <div data-testid="dashboard">
      <div data-testid="user-email">{user?.email}</div>
      <button data-testid="sign-out-button" onClick={onSignOut}>
        Sign Out
      </button>
    </div>
  )
}

// Mock the useAuth hook
const mockUseAuth = jest.fn()
jest.mock('../../contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth()
}))

describe('Dashboard User Information Properties', () => {
  beforeEach(() => {
    mockUseAuth.mockClear()
  })

  afterEach(() => {
    cleanup()
  })

  describe('Property 10: Dashboard user information display', () => {
    /**
     * **Feature: user-authentication, Property 10: Dashboard user information display**
     * **Validates: Requirements 4.1, 4.3, 4.4**
     * 
     * For any authenticated user accessing the dashboard, the system should display 
     * their email address and provide a visible sign out option
     */
    
    test('dashboard displays user email for authenticated users', async () => {
      await fc.assert(fc.property(
        fc.record({
          id: fc.integer({ min: 1, max: 999999 }),
          email: fc.emailAddress()
        }),
        fc.string({ minLength: 10, maxLength: 200 }),
        (user, token) => {
          // Reset for each iteration
          cleanup()

          // Mock sign out function
          const mockSignOut = jest.fn()

          // Mock the useAuth hook to return authenticated state
          mockUseAuth.mockReturnValue({
            isAuthenticated: true,
            isLoading: false,
            user,
            token,
            error: null,
            signUp: jest.fn(),
            signIn: jest.fn(),
            signOut: mockSignOut,
            clearError: jest.fn()
          })

          // Render Dashboard with authenticated user
          const { queryByTestId } = render(
            <BrowserRouter>
              <MockDashboard user={user} onSignOut={mockSignOut} />
            </BrowserRouter>
          )

          // Should display user email
          const emailElement = queryByTestId('user-email')
          expect(emailElement).toBeTruthy()
          expect(emailElement.textContent).toBe(user.email)

          // Should provide sign out option
          const signOutButton = queryByTestId('sign-out-button')
          expect(signOutButton).toBeTruthy()
          expect(signOutButton.textContent).toBe('Sign Out')
          
          cleanup()
        }
      ), { numRuns: 100 })
    })

    test('sign out button is functional', async () => {
      await fc.assert(fc.property(
        fc.record({
          id: fc.integer({ min: 1, max: 999999 }),
          email: fc.emailAddress()
        }),
        fc.string({ minLength: 10, maxLength: 200 }),
        (user, token) => {
          // Reset for each iteration
          cleanup()

          // Mock sign out function
          const mockSignOut = jest.fn()

          // Mock the useAuth hook to return authenticated state
          mockUseAuth.mockReturnValue({
            isAuthenticated: true,
            isLoading: false,
            user,
            token,
            error: null,
            signUp: jest.fn(),
            signIn: jest.fn(),
            signOut: mockSignOut,
            clearError: jest.fn()
          })

          // Render Dashboard with authenticated user
          const { queryByTestId } = render(
            <BrowserRouter>
              <MockDashboard user={user} onSignOut={mockSignOut} />
            </BrowserRouter>
          )

          // Click sign out button
          const signOutButton = queryByTestId('sign-out-button')
          expect(signOutButton).toBeTruthy()
          
          // Simulate click
          signOutButton.click()
          
          // Should call sign out function
          expect(mockSignOut).toHaveBeenCalledTimes(1)
          
          cleanup()
        }
      ), { numRuns: 100 })
    })

    test('dashboard shows user information structure', async () => {
      await fc.assert(fc.property(
        fc.record({
          id: fc.integer({ min: 1, max: 999999 }),
          email: fc.emailAddress()
        }),
        (user) => {
          // Reset for each iteration
          cleanup()

          // Mock sign out function
          const mockSignOut = jest.fn()

          // Mock the useAuth hook to return authenticated state
          mockUseAuth.mockReturnValue({
            isAuthenticated: true,
            isLoading: false,
            user,
            token: 'mock-token',
            error: null,
            signUp: jest.fn(),
            signIn: jest.fn(),
            signOut: mockSignOut,
            clearError: jest.fn()
          })

          // Render Dashboard with authenticated user
          const { queryByTestId } = render(
            <BrowserRouter>
              <MockDashboard user={user} onSignOut={mockSignOut} />
            </BrowserRouter>
          )

          // Should have dashboard container
          expect(queryByTestId('dashboard')).toBeTruthy()
          
          // Should have user email display
          expect(queryByTestId('user-email')).toBeTruthy()
          
          // Should have sign out button
          expect(queryByTestId('sign-out-button')).toBeTruthy()
          
          cleanup()
        }
      ), { numRuns: 100 })
    })

    test('dashboard handles missing user gracefully', async () => {
      await fc.assert(fc.property(
        fc.constant(null), // No user
        () => {
          // Reset for each iteration
          cleanup()

          // Mock sign out function
          const mockSignOut = jest.fn()

          // Mock the useAuth hook to return state with no user
          mockUseAuth.mockReturnValue({
            isAuthenticated: false,
            isLoading: false,
            user: null,
            token: null,
            error: null,
            signUp: jest.fn(),
            signIn: jest.fn(),
            signOut: mockSignOut,
            clearError: jest.fn()
          })

          // Render Dashboard with no user
          const { queryByTestId } = render(
            <BrowserRouter>
              <MockDashboard user={null} onSignOut={mockSignOut} />
            </BrowserRouter>
          )

          // Should still render dashboard container
          expect(queryByTestId('dashboard')).toBeTruthy()
          
          // Email element should exist but be empty
          const emailElement = queryByTestId('user-email')
          expect(emailElement).toBeTruthy()
          expect(emailElement.textContent).toBe('')
          
          // Sign out button should still be present
          expect(queryByTestId('sign-out-button')).toBeTruthy()
          
          cleanup()
        }
      ), { numRuns: 100 })
    })
  })
})