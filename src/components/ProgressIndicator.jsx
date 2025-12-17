import React from 'react'

/**
 * ProgressIndicator Component - Visual progress display for multi-step form
 * 
 * Shows current step position, total steps, and accessible progress information
 * Requirements: 2.5 (display progress indicator), 6.5 (accessible progress information)
 * Accessibility: 6.1, 6.2, 6.3, 6.4, 6.5 (semantic HTML, keyboard navigation, ARIA attributes, progress announcements)
 */
function ProgressIndicator({ 
  currentStep, 
  totalSteps, 
  stepLabels = [] 
}) {
  // Calculate progress percentage
  const progressPercentage = Math.round((currentStep / totalSteps) * 100)
  
  // Generate step indicators
  const renderStepIndicators = () => {
    const steps = []
    
    for (let i = 1; i <= totalSteps; i++) {
      const isCompleted = i < currentStep
      const isCurrent = i === currentStep
      const stepLabel = stepLabels[i - 1] || `Step ${i}`
      
      steps.push(
        <div key={i} className="flex items-center">
          {/* Step Circle */}
          <div
            className={`
              flex items-center justify-center w-8 h-8 rounded-full border-2 text-sm font-medium transition-colors
              ${isCompleted 
                ? 'bg-slate-900 border-slate-900 text-white' 
                : isCurrent 
                  ? 'bg-saloMint border-slate-900 text-slate-900' 
                  : 'bg-white border-slate-300 text-slate-400'
              }
            `}
            role="img"
            aria-label={`${stepLabel}${isCompleted ? ' - Completed' : isCurrent ? ' - Current step' : ' - Upcoming step'}`}
          >
            {isCompleted ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            ) : (
              <span aria-hidden="true">{i}</span>
            )}
          </div>
          
          {/* Connector Line (except for last step) */}
          {i < totalSteps && (
            <div
              className={`
                flex-1 h-0.5 mx-2 transition-colors
                ${isCompleted ? 'bg-slate-900' : 'bg-slate-300'}
              `}
              aria-hidden="true"
            />
          )}
        </div>
      )
    }
    
    return steps
  }

  return (
    <div className="w-full max-w-2xl mx-auto mb-8" role="region" aria-label="Form ilerlemesi">
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm font-medium text-slate-700">
            Check-in İlerlemeniz 🌱
          </span>
          <span className="text-sm text-slate-600" aria-label={`Step ${currentStep} of ${totalSteps}`}>
            {currentStep} of {totalSteps}
          </span>
        </div>
        
        {/* Visual Progress Bar */}
        <div 
          className="w-full bg-slate-200 rounded-full h-3 overflow-hidden"
          role="progressbar"
          aria-valuenow={currentStep}
          aria-valuemin="1"
          aria-valuemax={totalSteps}
          aria-label={`Stress check-in progress: step ${currentStep} of ${totalSteps}, ${progressPercentage}% complete`}
        >
          <div
            className="bg-gradient-to-r from-slate-900 to-slate-700 h-3 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
            aria-hidden="true"
          />
        </div>
        
        {/* Screen Reader Progress Text */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          Wellness check-in'inizde şu anda {totalSteps} adımın {currentStep}. adımındasınız. 
          %{progressPercentage} tamamlandı. {stepLabels[currentStep - 1] ? `Mevcut soru: ${stepLabels[currentStep - 1]}` : ''}
        </div>
      </div>

      {/* Step Indicators */}
      <nav aria-label="Adım göstergeleri" className="flex items-center justify-between">
        {renderStepIndicators()}
      </nav>
      
      {/* Current Step Label */}
      {stepLabels[currentStep - 1] && (
        <div className="mt-4 text-center">
          <span className="text-sm text-slate-600 bg-saloMint/30 px-3 py-1 rounded-full">
            Şu an: {stepLabels[currentStep - 1]} 🌿
          </span>
        </div>
      )}
    </div>
  )
}

export default ProgressIndicator