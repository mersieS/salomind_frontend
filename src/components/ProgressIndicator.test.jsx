import React from 'react'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import ProgressIndicator from './ProgressIndicator'

describe('ProgressIndicator Component', () => {
  test('renders progress indicator with correct step information', () => {
    const stepLabels = ['Step 1', 'Step 2', 'Step 3']
    
    render(
      <ProgressIndicator
        currentStep={2}
        totalSteps={3}
        stepLabels={stepLabels}
      />
    )

    expect(screen.getByText('2 of 3')).toBeInTheDocument()
    expect(screen.getByText('Current: Step 2')).toBeInTheDocument()
  })

  test('renders progress bar with correct aria attributes', () => {
    render(
      <ProgressIndicator
        currentStep={2}
        totalSteps={4}
      />
    )

    const progressBar = screen.getByRole('progressbar')
    expect(progressBar).toHaveAttribute('aria-valuenow', '2')
    expect(progressBar).toHaveAttribute('aria-valuemin', '1')
    expect(progressBar).toHaveAttribute('aria-valuemax', '4')
    expect(progressBar).toHaveAttribute('aria-label', 'Form progress: step 2 of 4')
  })

  test('shows completed steps with checkmarks', () => {
    render(
      <ProgressIndicator
        currentStep={3}
        totalSteps={5}
      />
    )

    // First two steps should be completed (have checkmarks)
    // Check for SVG elements within completed step indicators
    const completedStepSvgs = document.querySelectorAll('svg')
    expect(completedStepSvgs.length).toBeGreaterThanOrEqual(2) // Steps 1 and 2 are completed
  })

  test('calculates progress percentage correctly', () => {
    render(
      <ProgressIndicator
        currentStep={3}
        totalSteps={4}
      />
    )

    // 3/4 = 75%
    const progressBar = screen.getByRole('progressbar')
    const progressFill = progressBar.querySelector('div')
    expect(progressFill).toHaveStyle('width: 75%')
  })

  test('provides screen reader progress information', () => {
    render(
      <ProgressIndicator
        currentStep={1}
        totalSteps={3}
      />
    )

    expect(screen.getByText(/You are on step 1 of 3/)).toBeInTheDocument()
    expect(screen.getByText(/33% complete/)).toBeInTheDocument()
  })

  test('renders without step labels', () => {
    render(
      <ProgressIndicator
        currentStep={2}
        totalSteps={3}
      />
    )

    expect(screen.getByText('2 of 3')).toBeInTheDocument()
    expect(screen.queryByText('Current:')).not.toBeInTheDocument()
  })
})