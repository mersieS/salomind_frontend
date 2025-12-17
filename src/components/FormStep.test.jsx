import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import FormStep from './FormStep'

describe('FormStep Component', () => {
  const mockStepConfig = {
    id: 'test_field',
    label: 'Test Field',
    inputType: 'number',
    min: 1,
    max: 10,
    placeholder: 'Enter a number',
    validation: (value) => {
      const num = Number(value)
      return !isNaN(num) && num >= 1 && num <= 10
    },
    errorMessage: 'Please enter a number between 1 and 10'
  }

  const mockOnChange = jest.fn()
  const mockOnNext = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('renders form step with label and input', () => {
    render(
      <FormStep
        stepConfig={mockStepConfig}
        value=""
        onChange={mockOnChange}
        onNext={mockOnNext}
        isLast={false}
        isLoading={false}
      />
    )

    expect(screen.getByLabelText('Test Field')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter a number')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument()
  })

  test('shows Finish button when isLast is true', () => {
    render(
      <FormStep
        stepConfig={mockStepConfig}
        value="5"
        onChange={mockOnChange}
        onNext={mockOnNext}
        isLast={true}
        isLoading={false}
      />
    )

    expect(screen.getByRole('button', { name: 'Finish' })).toBeInTheDocument()
  })

  test('calls onChange when input value changes', () => {
    render(
      <FormStep
        stepConfig={mockStepConfig}
        value=""
        onChange={mockOnChange}
        onNext={mockOnNext}
        isLast={false}
        isLoading={false}
      />
    )

    const input = screen.getByLabelText('Test Field')
    fireEvent.change(input, { target: { value: '5' } })

    expect(mockOnChange).toHaveBeenCalledWith('test_field', '5')
  })

  test('shows validation error for invalid input', () => {
    render(
      <FormStep
        stepConfig={mockStepConfig}
        value=""
        onChange={mockOnChange}
        onNext={mockOnNext}
        isLast={false}
        isLoading={false}
      />
    )

    const input = screen.getByLabelText('Test Field')
    fireEvent.change(input, { target: { value: '15' } })
    
    const button = screen.getByRole('button', { name: 'Continue' })
    fireEvent.click(button)

    expect(screen.getByText('Please enter a number between 1 and 10')).toBeInTheDocument()
    expect(mockOnNext).not.toHaveBeenCalled()
  })

  test('calls onNext when valid input is submitted', () => {
    render(
      <FormStep
        stepConfig={mockStepConfig}
        value="5"
        onChange={mockOnChange}
        onNext={mockOnNext}
        isLast={false}
        isLoading={false}
      />
    )

    const button = screen.getByRole('button', { name: 'Continue' })
    fireEvent.click(button)

    expect(mockOnNext).toHaveBeenCalled()
  })

  test('renders range input type correctly', () => {
    const rangeConfig = {
      ...mockStepConfig,
      inputType: 'range',
      min: 1,
      max: 5
    }

    render(
      <FormStep
        stepConfig={rangeConfig}
        value="3"
        onChange={mockOnChange}
        onNext={mockOnNext}
        isLast={false}
        isLoading={false}
      />
    )

    const input = screen.getByLabelText('Test Field')
    expect(input).toHaveAttribute('type', 'range')
    expect(input).toHaveAttribute('min', '1')
    expect(input).toHaveAttribute('max', '5')
  })
})