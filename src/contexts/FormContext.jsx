import React, { createContext, useContext, useState, useEffect } from 'react'
import StorageService from '../services/storageService'

// Create FormContext
const FormContext = createContext()

// Custom hook to use FormContext
export function useForm() {
  const context = useContext(FormContext)
  if (!context) {
    throw new Error('useForm must be used within a FormProvider')
  }
  return context
}

// Initial form data structure based on StressRecord model
const initialFormData = {
  mood: null,
  stress_feeling: null,
  heart_rate: null,
  physical_fatigue: null,
  sleep_hours: null,
  sleep_quality: null,
  caffeine_intake: null,
  screen_time: null
}

// FormProvider component for multi-step form state management
export function FormProvider({ children }) {
  const [formData, setFormData] = useState(initialFormData)
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(true)

  // Initialize form data from storage on mount
  useEffect(() => {
    try {
      const storedFormData = StorageService.getFormData()
      if (storedFormData && Object.keys(storedFormData).length > 0) {
        // Merge stored data with initial structure to ensure all fields exist
        setFormData({ ...initialFormData, ...storedFormData })
      }
      setIsLoading(false)
    } catch (error) {
      console.error('Error loading form data from storage:', error)
      setIsLoading(false)
    }
  }, [])

  // Update form data for a specific step and persist to storage
  const updateFormData = (step, value) => {
    try {
      const updatedFormData = {
        ...formData,
        [step]: value
      }
      
      setFormData(updatedFormData)
      
      // Persist to storage immediately (requirement 2.2 - store value locally)
      StorageService.saveFormData(updatedFormData)
    } catch (error) {
      console.error('Error updating form data:', error)
      throw new Error('Failed to save form data')
    }
  }

  // Reset form to initial state and clear storage
  const resetForm = () => {
    try {
      setFormData(initialFormData)
      setCurrentStep(1)
      StorageService.clearFormData()
    } catch (error) {
      console.error('Error resetting form:', error)
    }
  }

  // Set current step (with validation)
  const setCurrentStepSafe = (step) => {
    if (typeof step !== 'number' || step < 1 || step > 8) {
      console.error('Invalid step number:', step)
      return
    }
    setCurrentStep(step)
  }

  // Get form completion status
  const getFormCompletionStatus = () => {
    const totalSteps = 8
    const completedSteps = Object.values(formData).filter(value => value !== null && value !== undefined).length
    return {
      completedSteps,
      totalSteps,
      isComplete: completedSteps === totalSteps,
      percentage: Math.round((completedSteps / totalSteps) * 100)
    }
  }

  // Check if a specific step has data
  const isStepCompleted = (stepField) => {
    return formData[stepField] !== null && formData[stepField] !== undefined
  }

  // Get the form data ready for submission (with user_id)
  const getSubmissionData = (userId) => {
    if (!userId) {
      throw new Error('User ID is required for form submission')
    }
    
    return {
      user_id: userId,
      ...formData
    }
  }

  const value = {
    formData,
    updateFormData,
    resetForm,
    currentStep,
    setCurrentStep: setCurrentStepSafe,
    isLoading,
    getFormCompletionStatus,
    isStepCompleted,
    getSubmissionData
  }

  return (
    <FormContext.Provider value={value}>
      {children}
    </FormContext.Provider>
  )
}