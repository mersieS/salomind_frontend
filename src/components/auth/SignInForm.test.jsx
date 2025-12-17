import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { SignInForm } from './SignInForm'
import { AuthProvider } from '../../contexts/AuthContext'

// Mock the auth service
jest.mock('../../services/authService', () => ({
  authService: {
    signIn: jest.fn()
  }
}))

// Mock the storage service
jest.mock('../../services/storageService', () => ({
  default: {
    getToken: jest.fn(() => null),
    getUser: jest.fn(() => null),
    setToken: jest.fn(),
    setUser: jest.fn(),
    clearAuth: jest.fn()
  }
}))

const renderSignInForm = () => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <SignInForm />
      </AuthProvider>
    </BrowserRouter>
  )
}

describe('SignInForm', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('renders sign in form with email and password fields', () => {
    renderSignInForm()
    
    expect(screen.getByRole('heading', { name: 'Giriş Yap' })).toBeInTheDocument()
    expect(screen.getByLabelText('E-posta Adresi')).toBeInTheDocument()
    expect(screen.getByLabelText('Şifre')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Giriş Yap' })).toBeInTheDocument()
  })

  test('shows validation errors for empty fields', async () => {
    renderSignInForm()
    
    const submitButton = screen.getByRole('button', { name: 'Giriş Yap' })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Email is required')).toBeInTheDocument()
      expect(screen.getByText('Password is required')).toBeInTheDocument()
    })
  })

  test('shows validation error for invalid email format', async () => {
    renderSignInForm()
    
    const emailInput = screen.getByLabelText('E-posta Adresi')
    const submitButton = screen.getByRole('button', { name: 'Giriş Yap' })
    
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument()
    })
  })

  test('clears validation errors when user starts typing', async () => {
    renderSignInForm()
    
    const emailInput = screen.getByLabelText('E-posta Adresi')
    const submitButton = screen.getByRole('button', { name: 'Giriş Yap' })
    
    // Trigger validation error
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Email is required')).toBeInTheDocument()
    })
    
    // Start typing to clear error
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    
    await waitFor(() => {
      expect(screen.queryByText('Email is required')).not.toBeInTheDocument()
    })
  })

  test('has link to sign up page', () => {
    renderSignInForm()
    
    const signUpLink = screen.getByText('Hesap oluşturun')
    expect(signUpLink).toBeInTheDocument()
    expect(signUpLink.closest('a')).toHaveAttribute('href', '/signup')
  })
})