import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { Dashboard } from './Dashboard'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

// Mock the useAuth hook
jest.mock('../contexts/AuthContext')
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn()
}))

const mockNavigate = jest.fn()

describe('Dashboard Component', () => {
  beforeEach(() => {
    useNavigate.mockReturnValue(mockNavigate)
    mockNavigate.mockClear()
  })

  const renderDashboard = () => {
    return render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    )
  }

  test('renders dashboard for authenticated user', () => {
    const mockUser = { id: 1, email: 'test@example.com' }
    const mockSignOut = jest.fn()

    useAuth.mockReturnValue({
      user: mockUser,
      signOut: mockSignOut,
      isAuthenticated: true,
      isLoading: false
    })

    renderDashboard()

    // Check if user email is displayed
    expect(screen.getByTestId('user-email')).toHaveTextContent('test@example.com')
    expect(screen.getByTestId('dashboard-user-email')).toHaveTextContent('test@example.com')
    expect(screen.getByTestId('dashboard-user-id')).toHaveTextContent('#1')
    
    // Check if sign out button is present
    expect(screen.getByTestId('sign-out-button')).toBeInTheDocument()
    
    // Check if main dashboard content is present
    expect(screen.getByTestId('dashboard')).toBeInTheDocument()
    expect(screen.getByText('Hoş geldin!')).toBeInTheDocument()
  })

  test('shows loading state when loading', () => {
    useAuth.mockReturnValue({
      user: null,
      signOut: jest.fn(),
      isAuthenticated: false,
      isLoading: true
    })

    renderDashboard()

    expect(screen.getByText('Yükleniyor...')).toBeInTheDocument()
    expect(screen.queryByTestId('dashboard')).not.toBeInTheDocument()
  })

  test('redirects to sign in when not authenticated', () => {
    useAuth.mockReturnValue({
      user: null,
      signOut: jest.fn(),
      isAuthenticated: false,
      isLoading: false
    })

    renderDashboard()

    expect(mockNavigate).toHaveBeenCalledWith('/signin', { replace: true })
  })

  test('handles sign out correctly', async () => {
    const mockUser = { id: 1, email: 'test@example.com' }
    const mockSignOut = jest.fn().mockResolvedValue()

    useAuth.mockReturnValue({
      user: mockUser,
      signOut: mockSignOut,
      isAuthenticated: true,
      isLoading: false
    })

    renderDashboard()

    const signOutButton = screen.getByTestId('sign-out-button')
    fireEvent.click(signOutButton)

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalledTimes(1)
      expect(mockNavigate).toHaveBeenCalledWith('/signin', { replace: true })
    })
  })

  test('handles sign out error gracefully', async () => {
    const mockUser = { id: 1, email: 'test@example.com' }
    const mockSignOut = jest.fn().mockRejectedValue(new Error('Sign out failed'))

    useAuth.mockReturnValue({
      user: mockUser,
      signOut: mockSignOut,
      isAuthenticated: true,
      isLoading: false
    })

    // Mock console.error to avoid error output in tests
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

    renderDashboard()

    const signOutButton = screen.getByTestId('sign-out-button')
    fireEvent.click(signOutButton)

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalledTimes(1)
      expect(mockNavigate).toHaveBeenCalledWith('/signin', { replace: true })
      expect(consoleSpy).toHaveBeenCalledWith('Sign out error:', expect.any(Error))
    })

    consoleSpy.mockRestore()
  })

  test('renders nothing when not authenticated and not loading', () => {
    useAuth.mockReturnValue({
      user: null,
      signOut: jest.fn(),
      isAuthenticated: false,
      isLoading: false
    })

    const { container } = renderDashboard()

    // Should render nothing (empty container)
    expect(container.firstChild).toBeNull()
  })

  test('displays user information correctly', () => {
    const mockUser = { id: 123, email: 'user@test.com' }

    useAuth.mockReturnValue({
      user: mockUser,
      signOut: jest.fn(),
      isAuthenticated: true,
      isLoading: false
    })

    renderDashboard()

    // Check user information display
    expect(screen.getByTestId('dashboard-user-email')).toHaveTextContent('user@test.com')
    expect(screen.getByTestId('dashboard-user-id')).toHaveTextContent('#123')
  })
})