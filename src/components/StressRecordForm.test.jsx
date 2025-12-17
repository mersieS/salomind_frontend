import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import '@testing-library/jest-dom'
import StressRecordForm from './StressRecordForm'
import { FormProvider } from '../contexts/FormContext'
import { UserProvider } from '../contexts/UserContext'
import { AuthProvider } from '../contexts/AuthContext'

// Mock the API service
jest.mock('../services/apiService', () => ({
  createStressRecord: jest.fn()
}))

// Mock the storage service
jest.mock('../services/storageService', () => ({
  getUserId: jest.fn(() => 'test-user-123'),
  setUserId: jest.fn(),
  removeUserId: jest.fn(),
  getFormData: jest.fn(() => ({})),
  saveFormData: jest.fn(),
  clearFormData: jest.fn(),
  getTokens: jest.fn(() => null),
  getUser: jest.fn(() => null),
  clearAuth: jest.fn()
}))

// Test wrapper component
const TestWrapper = ({ children }) => (
  <BrowserRouter>
    <AuthProvider>
      <UserProvider>
        <FormProvider>
          {children}
        </FormProvider>
      </UserProvider>
    </AuthProvider>
  </BrowserRouter>
)

describe('StressRecordForm Component', () => {
  test('renders form with progress indicator and first step', async () => {
    render(
      <TestWrapper>
        <StressRecordForm />
      </TestWrapper>
    )

    await waitFor(() => {
      expect(screen.getByText('Daily Stress Check-in')).toBeInTheDocument()
    })

    expect(screen.getByText('How would you rate your overall mood today?')).toBeInTheDocument()
    expect(screen.getByText('1 of 8')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument()
  })

  test('renders without crashing', () => {
    render(
      <TestWrapper>
        <StressRecordForm />
      </TestWrapper>
    )

    // Just check that the component renders something
    expect(document.body).toBeInTheDocument()
  })

  test('renders progress indicator with correct step labels', async () => {
    render(
      <TestWrapper>
        <StressRecordForm />
      </TestWrapper>
    )

    await waitFor(() => {
      expect(screen.getByText('Current: Mood')).toBeInTheDocument()
    })
  })

  test('prevents backward navigation message is displayed', async () => {
    render(
      <TestWrapper>
        <StressRecordForm />
      </TestWrapper>
    )

    await waitFor(() => {
      expect(screen.getByText(/Complete each step to continue. You cannot go back to previous steps./)).toBeInTheDocument()
    })
  })
})