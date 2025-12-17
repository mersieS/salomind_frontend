import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { AvailabilityChecker } from './AvailabilityChecker'
import { UserProvider } from '../contexts/UserContext'
import { AuthProvider } from '../contexts/AuthContext'
import ApiService from '../services/apiService'

// Mock the ApiService
jest.mock('../services/apiService')

// Mock react-router-dom
const mockNavigate = jest.fn()
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}))

// Mock AuthContext to provide authenticated user
const mockAuthContextValue = {
  user: { id: 'test-user-123', email: 'test@example.com' },
  isAuthenticated: true,
  isLoading: false,
  error: null
}

jest.mock('../contexts/AuthContext', () => ({
  ...jest.requireActual('../contexts/AuthContext'),
  useAuth: () => mockAuthContextValue
}))

// Helper function to render AvailabilityChecker with all required providers
const renderAvailabilityChecker = () => {
  return render(
    <BrowserRouter>
      <UserProvider>
        <AvailabilityChecker />
      </UserProvider>
    </BrowserRouter>
  )
}

describe('AvailabilityChecker', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('displays loading state initially', () => {
    // Mock a pending API call
    ApiService.checkAvailability.mockImplementation(() => new Promise(() => {}))
    
    renderAvailabilityChecker()
    
    expect(screen.getByText('Checking availability...')).toBeInTheDocument()
  })

  test('navigates to creation flow when can_create_today is true', async () => {
    // Mock successful API response with can_create_today: true
    ApiService.checkAvailability.mockResolvedValue({ can_create_today: true })
    
    renderAvailabilityChecker()
    
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/stress-record/create', { replace: true })
    })
  })

  test('navigates to dashboard when can_create_today is false', async () => {
    // Mock successful API response with can_create_today: false
    ApiService.checkAvailability.mockResolvedValue({ can_create_today: false })
    
    renderAvailabilityChecker()
    
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true })
    })
  })

  test('displays error message when API call fails', async () => {
    // Mock API failure
    const errorMessage = 'Network error'
    ApiService.checkAvailability.mockRejectedValue(new Error(errorMessage))
    
    renderAvailabilityChecker()
    
    await waitFor(() => {
      expect(screen.getByText('Unable to Check Availability')).toBeInTheDocument()
      expect(screen.getByText(errorMessage)).toBeInTheDocument()
      expect(screen.getByText('Try Again')).toBeInTheDocument()
    })
  })

  test('displays error for invalid API response format', async () => {
    // Mock invalid API response
    ApiService.checkAvailability.mockResolvedValue({ invalid: 'response' })
    
    renderAvailabilityChecker()
    
    await waitFor(() => {
      expect(screen.getByText('Unable to Check Availability')).toBeInTheDocument()
      expect(screen.getByText('Failed to determine available actions')).toBeInTheDocument()
    })
  })
})