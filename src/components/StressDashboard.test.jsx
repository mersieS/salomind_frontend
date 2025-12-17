import { render, screen, waitFor } from '@testing-library/react'
import { StressDashboard } from './StressDashboard'
import { useUser } from '../contexts/UserContext'
import ApiService from '../services/apiService'

// Mock dependencies
jest.mock('../contexts/UserContext')
jest.mock('../services/apiService')
jest.mock('./StressChart', () => {
  return function MockStressChart({ data }) {
    return <div data-testid="stress-chart">Chart with {data?.length || 0} records</div>
  }
})

describe('StressDashboard Component', () => {
  const mockWeeklyData = {
    records: [
      {
        id: '1',
        user_id: 'test-user',
        mood: 3,
        stress_feeling: 2,
        heart_rate: 75,
        physical_fatigue: 2,
        sleep_hours: 7.5,
        sleep_quality: 4,
        caffeine_intake: 1,
        screen_time: 6,
        created_at: '2024-01-01T10:00:00Z'
      },
      {
        id: '2',
        user_id: 'test-user',
        mood: 4,
        stress_feeling: 3,
        heart_rate: 80,
        physical_fatigue: 3,
        sleep_hours: 6.5,
        sleep_quality: 3,
        caffeine_intake: 2,
        screen_time: 8,
        created_at: '2024-01-02T10:00:00Z'
      }
    ],
    week_start: '2024-01-01',
    week_end: '2024-01-07'
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('renders loading state initially', () => {
    useUser.mockReturnValue({
      userId: null,
      isLoading: true,
      error: null
    })

    render(<StressDashboard />)

    expect(screen.getByText('Loading your stress data...')).toBeInTheDocument()
  })

  test('renders error state when user error occurs', () => {
    useUser.mockReturnValue({
      userId: null,
      isLoading: false,
      error: 'User not found'
    })

    render(<StressDashboard />)

    expect(screen.getByText('Unable to Load Dashboard')).toBeInTheDocument()
    expect(screen.getByText('User not found')).toBeInTheDocument()
    expect(screen.getByText('Try Again')).toBeInTheDocument()
  })

  test('renders error state when no user ID available', () => {
    useUser.mockReturnValue({
      userId: null,
      isLoading: false,
      error: null
    })

    render(<StressDashboard />)

    expect(screen.getByText('Unable to Load Dashboard')).toBeInTheDocument()
    expect(screen.getByText('User ID not available')).toBeInTheDocument()
    expect(screen.getByText('Try Again')).toBeInTheDocument()
  })

  test('renders dashboard with weekly data successfully', async () => {
    useUser.mockReturnValue({
      userId: 'test-user',
      isLoading: false,
      error: null
    })

    ApiService.getWeeklyData.mockResolvedValue(mockWeeklyData)

    render(<StressDashboard />)

    await waitFor(() => {
      expect(screen.getByText('Your Stress Dashboard')).toBeInTheDocument()
      expect(screen.getByText('Current Stress Level')).toBeInTheDocument()
      expect(screen.getByText('Weekly Stress Trends')).toBeInTheDocument()
      expect(screen.getByTestId('stress-chart')).toBeInTheDocument()
    })

    // Check that API was called with correct user ID
    expect(ApiService.getWeeklyData).toHaveBeenCalledWith('test-user')
  })

  test('renders empty state when no data available', async () => {
    useUser.mockReturnValue({
      userId: 'test-user',
      isLoading: false,
      error: null
    })

    ApiService.getWeeklyData.mockResolvedValue({
      records: [],
      week_start: '2024-01-01',
      week_end: '2024-01-07'
    })

    render(<StressDashboard />)

    await waitFor(() => {
      expect(screen.getByText('Start Tracking Your Stress')).toBeInTheDocument()
      expect(screen.getByText('Create Your First Record')).toBeInTheDocument()
      expect(screen.queryByText('Current Stress Level')).not.toBeInTheDocument()
    })
  })

  test('handles API error gracefully', async () => {
    useUser.mockReturnValue({
      userId: 'test-user',
      isLoading: false,
      error: null
    })

    ApiService.getWeeklyData.mockRejectedValue(new Error('API Error'))

    render(<StressDashboard />)

    await waitFor(() => {
      expect(screen.getByText('Unable to Load Dashboard')).toBeInTheDocument()
      expect(screen.getByText('API Error')).toBeInTheDocument()
    })
  })

  test('displays user ID in navigation', async () => {
    useUser.mockReturnValue({
      userId: 'test-user-123',
      isLoading: false,
      error: null
    })

    ApiService.getWeeklyData.mockResolvedValue(mockWeeklyData)

    render(<StressDashboard />)

    await waitFor(() => {
      expect(screen.getByText('User: test-user-123')).toBeInTheDocument()
    })
  })

  test('shows correct stress level summary for low stress', async () => {
    const lowStressData = {
      records: [{
        ...mockWeeklyData.records[0],
        mood: 5, // High mood
        stress_feeling: 1, // Low stress
        heart_rate: 65,
        physical_fatigue: 1,
        sleep_quality: 5,
        sleep_hours: 8
      }],
      week_start: '2024-01-01',
      week_end: '2024-01-07'
    }

    useUser.mockReturnValue({
      userId: 'test-user',
      isLoading: false,
      error: null
    })

    ApiService.getWeeklyData.mockResolvedValue(lowStressData)

    render(<StressDashboard />)

    await waitFor(() => {
      expect(screen.getByText('Low')).toBeInTheDocument()
    })
  })
})