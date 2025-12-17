import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '../../contexts/AuthContext'
import { SignUpForm } from './SignUpForm'

// Mock the authService
jest.mock('../../services/authService', () => ({
  authService: {
    signUp: jest.fn()
  }
}))

// Mock the storageService
jest.mock('../../services/storageService', () => ({
  default: {
    getToken: jest.fn(() => null),
    getUser: jest.fn(() => null),
    setToken: jest.fn(),
    setUser: jest.fn(),
    clearAuth: jest.fn(),
    isAuthenticated: jest.fn(() => false),
    getAuthData: jest.fn(() => ({ token: null, user: null })),
    removeToken: jest.fn(),
    removeUser: jest.fn()
  }
}))

const renderSignUpForm = () => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <SignUpForm />
      </AuthProvider>
    </BrowserRouter>
  )
}

describe('SignUpForm', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('renders sign up form with all required fields', () => {
    renderSignUpForm()

    expect(screen.getByRole('heading', { name: /hesap oluştur/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/e-posta adresi/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^şifre$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/şifre tekrarı/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /hesap oluştur/i })).toBeInTheDocument()
  })

  test('shows validation errors for empty fields', async () => {
    renderSignUpForm()

    const submitButton = screen.getByRole('button', { name: /hesap oluştur/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/email is required/i)).toBeInTheDocument()
      expect(screen.getByText(/password is required/i)).toBeInTheDocument()
      expect(screen.getByText(/password confirmation is required/i)).toBeInTheDocument()
    })
  })

  test('shows validation error for invalid email format', async () => {
    renderSignUpForm()

    const emailInput = screen.getByLabelText(/e-posta adresi/i)
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } })

    const submitButton = screen.getByRole('button', { name: /hesap oluştur/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument()
    })
  })

  test('shows validation error for mismatched passwords', async () => {
    renderSignUpForm()

    const emailInput = screen.getByLabelText(/e-posta adresi/i)
    const passwordInput = screen.getByLabelText(/^şifre$/i)
    const confirmPasswordInput = screen.getByLabelText(/şifre tekrarı/i)

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'password123' } })
    fireEvent.change(confirmPasswordInput, { target: { value: 'different123' } })

    const submitButton = screen.getByRole('button', { name: /hesap oluştur/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
    })
  })

  test('clears validation errors when user starts typing', async () => {
    renderSignUpForm()

    const emailInput = screen.getByLabelText(/e-posta adresi/i)
    const submitButton = screen.getByRole('button', { name: /hesap oluştur/i })

    // Trigger validation error
    fireEvent.click(submitButton)
    await waitFor(() => {
      expect(screen.getByText(/email is required/i)).toBeInTheDocument()
    })

    // Start typing to clear error
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })

    await waitFor(() => {
      expect(screen.queryByText(/email is required/i)).not.toBeInTheDocument()
    })
  })

  test('has link to sign in page', () => {
    renderSignUpForm()

    const signInLink = screen.getByRole('link', { name: /giriş yapın/i })
    expect(signInLink).toBeInTheDocument()
    expect(signInLink).toHaveAttribute('href', '/signin')
  })

  test('form inputs have proper accessibility attributes', () => {
    renderSignUpForm()

    const emailInput = screen.getByLabelText(/e-posta adresi/i)
    const passwordInput = screen.getByLabelText(/^şifre$/i)
    const confirmPasswordInput = screen.getByLabelText(/şifre tekrarı/i)

    expect(emailInput).toHaveAttribute('type', 'email')
    expect(emailInput).toHaveAttribute('autoComplete', 'email')
    expect(passwordInput).toHaveAttribute('type', 'password')
    expect(passwordInput).toHaveAttribute('autoComplete', 'new-password')
    expect(confirmPasswordInput).toHaveAttribute('type', 'password')
    expect(confirmPasswordInput).toHaveAttribute('autoComplete', 'new-password')
  })
})