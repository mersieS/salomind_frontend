import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import Layout from '../Layout'

export function SignInForm() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [validationErrors, setValidationErrors] = useState({})
  const { signIn, isLoading, error, clearError, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  
  // Get success message and email from signup redirect
  const successMessage = location.state?.message
  const prefilledEmail = location.state?.email

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  // Redirect already authenticated users to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true })
    }
  }, [isAuthenticated, navigate])

  // Prefill email from signup redirect
  useEffect(() => {
    if (prefilledEmail) {
      setFormData(prev => ({
        ...prev,
        email: prefilledEmail
      }))
    }
  }, [prefilledEmail])

  const validateForm = () => {
    const errors = {}

    // Email validation
    if (!formData.email.trim()) {
      errors.email = 'Email is required'
    } else if (!emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address'
    }

    // Password validation
    if (!formData.password.trim()) {
      errors.password = 'Password is required'
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    // Clear validation error for this field when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }

    // Clear general error when user starts typing
    if (error) {
      clearError()
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validate form before submission
    if (!validateForm()) {
      return
    }

    try {
      await signIn(formData)
      // On success, navigate to dashboard
      navigate('/dashboard')
    } catch (err) {
      // Error is handled by the AuthContext and displayed via the error state
      console.error('Sign in failed:', err)
    }
  }

  return (
    <Layout showNavigation={false}>
      <div className="min-h-screen wellness-gradient flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-white/80 backdrop-blur-sm rounded-3xl p-8 soft-shadow-lg gentle-hover">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-semibold text-slate-900">
            Tekrar Hoş Geldiniz
          </h2>
          <p className="text-slate-600 max-w-sm mx-auto">
            Wellness yolculuğunuza devam etmek için giriş yapın. Sizi burada görmek güzel.
          </p>
          <p className="text-sm text-slate-500">
            Hesabınız yok mu?{' '}
            <Link
              to="/signup"
              className="font-medium text-slate-700 hover:text-slate-900 transition-colors underline decoration-saloMint decoration-2 underline-offset-2"
            >
              Yeni bir başlangıç yapın
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit} noValidate>
          {/* Success Message from Signup */}
          {successMessage && (
            <div className="rounded-2xl gentle-success p-4" role="alert">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.236 4.53L7.53 10.23a.75.75 0 00-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-800">
                    🌱 {successMessage}
                  </p>
                  <p className="text-xs text-green-700 mt-1">
                    Wellness yolculuğunuza başlamaya hazırsınız.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                E-posta Adresi
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`appearance-none relative block w-full px-3 py-2 border rounded-md placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 focus:z-10 sm:text-sm transition-colors ${
                  validationErrors.email
                    ? 'border-red-500 bg-red-50'
                    : 'border-slate-300 bg-white hover:border-slate-400'
                }`}
                placeholder="E-posta adresinizi girin"
                aria-describedby={validationErrors.email ? 'email-error' : undefined}
              />
              {validationErrors.email && (
                <div className="mt-2 gentle-error rounded-lg p-2" role="alert">
                  <p className="text-sm flex items-center gap-2">
                    <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    {validationErrors.email}
                  </p>
                </div>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
                Şifre
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleInputChange}
                className={`appearance-none relative block w-full px-3 py-2 border rounded-md placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 focus:z-10 sm:text-sm transition-colors ${
                  validationErrors.password
                    ? 'border-red-500 bg-red-50'
                    : 'border-slate-300 bg-white hover:border-slate-400'
                }`}
                placeholder="Şifrenizi girin"
                aria-describedby={validationErrors.password ? 'password-error' : undefined}
              />
              {validationErrors.password && (
                <div className="mt-2 gentle-error rounded-lg p-2" role="alert">
                  <p className="text-sm flex items-center gap-2">
                    <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    {validationErrors.password}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Server Error Display */}
          {error && (
            <div className="rounded-2xl gentle-error p-4" role="alert">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    Giriş yapamadık
                  </h3>
                  <div className="mt-1 text-sm text-red-700">
                    <p>{error}</p>
                    <p className="text-xs mt-1 text-red-600">Lütfen bilgilerinizi kontrol edip tekrar deneyin.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-full text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-saloMint disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:-translate-y-0.5 soft-glow"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="calm-spinner h-5 w-5 mr-3"></div>
                  Wellness alanınıza giriş yapılıyor...
                </div>
              ) : (
                <>
                  <span>Wellness Alanıma Giriş Yap</span>
                  <span className="ml-2">🌱</span>
                </>
              )}
            </button>
          </div>
        </form>
        </div>
      </div>
    </Layout>
  )
}