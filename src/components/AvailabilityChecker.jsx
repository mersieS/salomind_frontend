import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../contexts/UserContext'
import ApiService from '../services/apiService'
import Layout from './Layout'

/**
 * AvailabilityChecker Component
 * 
 * Handles the initial availability API call and routing decision based on can_create_today response.
 * This component implements Requirements 1.1, 1.2, 1.3, 1.4, 1.5 from the specification.
 */
export function AvailabilityChecker() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [availabilityData, setAvailabilityData] = useState(null)
  const { userId } = useUser()
  const navigate = useNavigate()

  useEffect(() => {
    if (userId) {
      checkAvailability()
    }
  }, [userId])

  /**
   * Calls the availability API and handles routing based on response
   * Implements Requirements 1.1, 1.2, 1.3, 1.4, 1.5
   */
  const checkAvailability = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Requirement 1.1: Call availability API with user identifier
      const response = await ApiService.checkAvailability(userId)
      setAvailabilityData(response)
      
      // Handle routing based on can_create_today response
      handleRouting(response)
      
    } catch (err) {
      console.error('Availability check failed:', err)
      
      // Requirement 1.4: Display error message and prevent further navigation
      setError(err.message || 'Failed to check availability')
      setLoading(false)
    }
  }

  /**
   * Handles conditional routing based on availability response
   * Implements Requirements 1.2, 1.3
   */
  const handleRouting = (response) => {
    try {
      if (response && typeof response.can_create_today === 'boolean') {
        if (response.can_create_today) {
          // Requirement 1.2: Redirect to Creation_Flow when can_create_today is true
          navigate('/stress-record/create', { replace: true })
        } else {
          // Requirement 1.3: Redirect to Dashboard when can_create_today is false
          navigate('/dashboard', { replace: true })
        }
      } else {
        throw new Error('Invalid availability response format')
      }
    } catch (err) {
      console.error('Routing error:', err)
      setError('Failed to determine available actions')
      setLoading(false)
    }
  }

  /**
   * Retry the availability check
   */
  const retryAvailabilityCheck = () => {
    if (userId) {
      checkAvailability()
    }
  }

  // Show loading state while availability check is in progress
  // Requirement 1.5: Display loading indicator during availability check
  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen calming-gradient flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="calm-spinner h-12 w-12 mx-auto"></div>
            <p className="text-slate-600 gentle-pulse">Preparing your wellness experience...</p>
          </div>
        </div>
      </Layout>
    )
  }

  // Show error state if availability check fails
  // Requirement 1.4: Display error message and prevent further navigation
  if (error) {
    return (
      <Layout>
        <div className="min-h-screen calming-gradient flex items-center justify-center">
          <div className="max-w-md mx-auto text-center space-y-6 p-6">
            <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            
            <div className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900">
                We're having trouble connecting
              </h2>
              <p className="text-slate-600">
                {error}
              </p>
              <p className="text-sm text-slate-500">
                Don't worry—this happens sometimes. Let's try connecting again.
              </p>
            </div>
            
            <button
              onClick={retryAvailabilityCheck}
              className="inline-flex items-center justify-center rounded-full bg-slate-900 px-8 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-slate-800 transform hover:-translate-y-0.5 soft-glow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              Try Again
            </button>
          </div>
        </div>
      </Layout>
    )
  }

  // This should not be reached as component should navigate away after successful check
  return (
    <Layout>
      <div className="min-h-screen calming-gradient flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="calm-spinner h-8 w-8 mx-auto"></div>
          <p className="text-slate-600 gentle-pulse">Taking you to your wellness space...</p>
        </div>
      </div>
    </Layout>
  )
}