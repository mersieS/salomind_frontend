import { render, screen } from '@testing-library/react'
import { StressChart } from './StressChart'

// Mock Recharts components
jest.mock('recharts', () => ({
  LineChart: ({ children }) => <div data-testid="line-chart">{children}</div>,
  Line: () => <div data-testid="line" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  ResponsiveContainer: ({ children }) => <div data-testid="responsive-container">{children}</div>
}))

describe('StressChart Component', () => {
  const mockData = [
    {
      id: '1',
      stress_score: 3.2,
      created_at: '2024-01-01T10:00:00Z'
    },
    {
      id: '2',
      stress_score: 6.8,
      created_at: '2024-01-02T10:00:00Z'
    },
    {
      id: '3',
      stress_score: 8.5,
      created_at: '2024-01-03T10:00:00Z'
    }
  ]

  test('renders chart with data', () => {
    render(<StressChart data={mockData} />)

    expect(screen.getByTestId('responsive-container')).toBeInTheDocument()
    expect(screen.getByTestId('line-chart')).toBeInTheDocument()
    expect(screen.getByTestId('line')).toBeInTheDocument()
    expect(screen.getByTestId('x-axis')).toBeInTheDocument()
    expect(screen.getByTestId('y-axis')).toBeInTheDocument()
  })

  test('renders empty state when no data provided', () => {
    render(<StressChart data={[]} />)

    expect(screen.getByText('No stress data available')).toBeInTheDocument()
    expect(screen.getByText('Start tracking your stress to see patterns here')).toBeInTheDocument()
    expect(screen.queryByTestId('line-chart')).not.toBeInTheDocument()
  })

  test('renders empty state when data is null', () => {
    render(<StressChart data={null} />)

    expect(screen.getByText('No stress data available')).toBeInTheDocument()
    expect(screen.queryByTestId('line-chart')).not.toBeInTheDocument()
  })

  test('renders stress level legend', () => {
    render(<StressChart data={mockData} />)

    expect(screen.getByText('Low (1-3.3)')).toBeInTheDocument()
    expect(screen.getByText('Medium (3.4-6.6)')).toBeInTheDocument()
    expect(screen.getByText('High (6.7-10)')).toBeInTheDocument()
  })

  test('accepts custom height prop', () => {
    render(<StressChart data={mockData} height={500} />)

    expect(screen.getByTestId('responsive-container')).toBeInTheDocument()
  })

  test('uses default height when not provided', () => {
    render(<StressChart data={mockData} />)

    expect(screen.getByTestId('responsive-container')).toBeInTheDocument()
  })
})