import React, { useState, useEffect } from 'react'

/**
 * FormStep Component - Individual step renderer for multi-step form
 * 
 * Handles different input types (number, range) with validation and error display
 * Requirements: 2.1 (one input field per step), 2.2 (store value locally)
 * Accessibility: 6.1, 6.2, 6.3, 6.4 (semantic HTML, keyboard navigation, ARIA attributes, error announcements)
 */
function FormStep({ 
  stepConfig, 
  value, 
  onChange, 
  onNext, 
  isLast, 
  isLoading,
  disabled = false 
}) {
  const [localValue, setLocalValue] = useState(value || '')
  const [validationError, setValidationError] = useState('')
  const [hasInteracted, setHasInteracted] = useState(false)

  // Sync local value with prop value
  useEffect(() => {
    setLocalValue(value || '')
  }, [value])

  // Validate input value
  const validateInput = (inputValue) => {
    if (!stepConfig.validation) {
      return { isValid: true, error: '' }
    }

    try {
      const isValid = stepConfig.validation(inputValue)
      return {
        isValid,
        error: isValid ? '' : stepConfig.errorMessage || 'Geçersiz giriş'
      }
    } catch (error) {
      return {
        isValid: false,
        error: 'Doğrulama hatası oluştu'
      }
    }
  }

  // Handle input change
  const handleChange = (event) => {
    const newValue = event.target.value
    setLocalValue(newValue)
    setHasInteracted(true)

    // Validate input
    const validation = validateInput(newValue)
    setValidationError(validation.error)

    // Call parent onChange if validation passes
    if (validation.isValid && onChange) {
      onChange(stepConfig.id, newValue)
    }
  }

  // Handle form submission (Continue/Finish button)
  const handleSubmit = (event) => {
    event.preventDefault()
    
    if (!hasInteracted && !localValue) {
      setValidationError('Bu alan zorunludur')
      return
    }

    const validation = validateInput(localValue)
    
    if (!validation.isValid) {
      setValidationError(validation.error)
      return
    }

    // Clear any validation errors
    setValidationError('')
    
    // Call parent onNext handler
    if (onNext) {
      onNext()
    }
  }

  // Determine if Continue/Finish button should be disabled
  const isSubmitDisabled = () => {
    if (isLoading || disabled) return true
    
    // If user hasn't interacted and no value exists, disable
    if (!hasInteracted && !localValue) return true
    
    // If there's a validation error, disable
    if (validationError) return true
    
    // If value exists but validation fails, disable
    if (localValue) {
      const validation = validateInput(localValue)
      return !validation.isValid
    }
    
    return false
  }

  // Render input based on type
  const renderInput = () => {
    const baseProps = {
      id: stepConfig.id,
      value: localValue,
      onChange: handleChange,
      disabled: isLoading || disabled,
      className: `w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-saloMint focus:border-slate-600 transition-colors ${
        validationError ? 'border-red-400 bg-red-50' : 'border-slate-300 hover:border-slate-400'
      }`,
      'aria-describedby': validationError ? `${stepConfig.id}-error ${stepConfig.id}-help` : `${stepConfig.id}-help`,
      'aria-invalid': validationError ? 'true' : 'false',
      'aria-required': 'true'
    }

    switch (stepConfig.inputType) {
      case 'range':
        return (
          <div className="space-y-3">
            <input
              {...baseProps}
              type="range"
              min={stepConfig.min}
              max={stepConfig.max}
              step={stepConfig.step || 1}
              className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer slider focus:outline-none focus:ring-2 focus:ring-saloMint focus:ring-offset-2"
              aria-valuetext={`${localValue || stepConfig.min} out of ${stepConfig.max}`}
            />
            <div className="flex justify-between text-sm text-slate-600" aria-hidden="true">
              <span>{stepConfig.min}</span>
              <span className="font-medium text-slate-900">{localValue || stepConfig.min}</span>
              <span>{stepConfig.max}</span>
            </div>
            {/* Screen reader value announcement */}
            <div className="sr-only" aria-live="polite" aria-atomic="true">
              Mevcut değer: {localValue || stepConfig.min} / {stepConfig.max}
            </div>
          </div>
        )
      
      case 'number':
      default:
        return (
          <input
            {...baseProps}
            type="number"
            min={stepConfig.min}
            max={stepConfig.max}
            step={stepConfig.step || 1}
            placeholder={stepConfig.placeholder}
            inputMode="numeric"
          />
        )
    }
  }

  return (
    <div className="max-w-md mx-auto p-6 wellness-form rounded-2xl soft-shadow-lg border border-white/20">
      <form onSubmit={handleSubmit} className="space-y-6 wellness-form" noValidate>
        {/* Step Label and Help Text */}
        <fieldset className="space-y-3">
          <legend className="sr-only">Adım {stepConfig.id}</legend>
          <label 
            htmlFor={stepConfig.id}
            className="block text-lg font-medium text-slate-900 mb-2"
          >
            {stepConfig.label}
          </label>
          
          {/* Helpful context for the input */}
          <div 
            id={`${stepConfig.id}-help`}
            className="text-sm text-slate-600 mb-3"
          >
            Bu soruyu düşünmek için zaman ayırın. Dürüst yanıtınız mevcut durumunuzu anlamamıza yardımcı olur. 🌱
          </div>
          
          {/* Input Field */}
          {renderInput()}
          
          {/* Validation Error */}
          {validationError && (
            <div 
              id={`${stepConfig.id}-error`}
              className="mt-2 gentle-error rounded-lg p-2"
              role="alert"
              aria-live="assertive"
            >
              <p className="text-sm flex items-start gap-2">
                <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
                <span>{validationError}</span>
              </p>
            </div>
          )}
        </fieldset>

        {/* Continue/Finish Button */}
        <button
          type="submit"
          disabled={isSubmitDisabled()}
          className={`w-full py-3 px-4 rounded-full font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-saloMint focus:ring-offset-2 ${
            isSubmitDisabled()
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-slate-900 text-white hover:bg-slate-800 hover:shadow-lg transform hover:-translate-y-0.5'
          }`}
          aria-describedby={isLast ? 'submit-help' : 'continue-help'}
        >
          {isLoading ? (
            <span className="flex items-center justify-center" aria-label="Yanıtınız işleniyor">
              <div className="calm-spinner h-5 w-5 mr-3"></div>
              Yanıtınız kaydediliyor...
            </span>
          ) : (
            <>
              {isLast ? 'Check-in\'inizi Tamamlayın 🌱' : 'Sonraki Soruya Geç ➜'}
              <span className="sr-only">
                {isLast ? '. Bu, wellness check-in\'inizi gönderecek.' : '. Bu, yanıtınızı kaydedecek ve sonraki soruya geçecek.'}
              </span>
            </>
          )}
        </button>
        
        {/* Hidden help text for screen readers */}
        <div className="sr-only">
          <div id="continue-help">
            Pressing this button will save your current response and advance to the next question in the stress check-in process.
          </div>
          <div id="submit-help">
            Pressing this button will complete your stress check-in and save all your responses.
          </div>
        </div>
      </form>
    </div>
  )
}

export default FormStep