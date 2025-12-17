import React, { useState, useEffect } from 'react'
import { useUser } from '../contexts/UserContext'
import ApiService from '../services/apiService'
import StressChart from './StressChart'
import Layout from './Layout'

/**
 * StressDashboard component for displaying weekly stress data and visualization
 * Implements requirements 4.1, 4.4, 4.5 for dashboard functionality
 */
export function StressDashboard() {
  const { userId, isLoading: userLoading, error: userError } = useUser()
  const [weeklyData, setWeeklyData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [chartConfig, setChartConfig] = useState({ height: 400 })

  // Process chart data - API already provides calculated stress_score and stress_level
  const processChartData = (records) => {
    return records || []
  }

  // Get current stress level summary
  const getCurrentStressLevel = (data) => {
    if (!data || data.length === 0) return null
    
    const latestRecord = data[data.length - 1]
    const level = latestRecord.stress_level
    
    if (level === 'Low') return { level: 'Low', color: 'text-green-600', bgColor: 'bg-green-50' }
    if (level === 'Medium') return { level: 'Medium', color: 'text-amber-600', bgColor: 'bg-amber-50' }
    if (level === 'High') return { level: 'High', color: 'text-red-600', bgColor: 'bg-red-50' }
    
    // Fallback to score-based calculation if stress_level is not provided
    const score = latestRecord.stress_score
    if (score <= 3.33) return { level: 'Low', color: 'text-green-600', bgColor: 'bg-green-50' }
    if (score <= 6.66) return { level: 'Medium', color: 'text-amber-600', bgColor: 'bg-amber-50' }
    return { level: 'High', color: 'text-red-600', bgColor: 'bg-red-50' }
  }

  // Calculate weekly average stress score
  const getWeeklyAverage = (data) => {
    if (!data || data.length === 0) return null
    
    const totalScore = data.reduce((sum, record) => sum + (record.stress_score || 0), 0)
    const average = totalScore / data.length
    
    let level = 'Orta'
    let color = 'text-amber-600'
    let bgColor = 'bg-amber-50'
    
    if (average <= 3.33) {
      level = 'Düşük'
      color = 'text-green-600'
      bgColor = 'bg-green-50'
    } else if (average > 6.66) {
      level = 'Yüksek'
      color = 'text-red-600'
      bgColor = 'bg-red-50'
    }
    
    return {
      average: Math.round(average * 10) / 10,
      level,
      color,
      bgColor
    }
  }

  // Fetch weekly stress data
  const fetchWeeklyData = async () => {
    if (!userId) return

    try {
      setLoading(true)
      setError(null)
      
      const response = await ApiService.getWeeklyData(userId)
      const processedRecords = processChartData(response || [])
      
      setWeeklyData({
        records: processedRecords
      })
    } catch (err) {
      console.error('Error fetching weekly data:', err)
      setError(err.message || 'Failed to load weekly stress data')
    } finally {
      setLoading(false)
    }
  }

  // Load data when component mounts or userId changes
  useEffect(() => {
    if (!userLoading && userId) {
      fetchWeeklyData()
    } else if (!userLoading && !userId && !userError) {
      setError('User ID not available')
      setLoading(false)
    } else if (!userLoading) {
      setLoading(false)
    }
  }, [userId, userLoading, userError])

  // Handle retry for failed API calls
  const handleRetry = () => {
    fetchWeeklyData()
  }

  // Loading state
  if (userLoading || loading) {
    return (
      <div className="min-h-screen calming-gradient flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="calm-spinner h-12 w-12 mx-auto"></div>
          <p className="text-slate-600 gentle-pulse">Ruhsal denge içgörüleriniz toplanıyor... 🌱</p>
        </div>
      </div>
    )
  }

  // Error state with retry option
  if (error || userError) {
    return (
      <div className="min-h-screen calming-gradient flex items-center justify-center">
        <div className="text-center space-y-6 max-w-md mx-auto p-6">
          <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-slate-900">Verilerinizi yüklemekte sorun yaşıyoruz</h2>
          <p className="text-slate-600">{error || userError}</p>
          <p className="text-sm text-slate-500">Endişelenmeyin—bilgileriniz güvende. Tekrar deneyelim.</p>
          <button
            onClick={handleRetry}
            className="px-8 py-3 bg-slate-900 text-white rounded-full hover:bg-slate-800 transition-all duration-200 transform hover:-translate-y-0.5 soft-glow"
          >
            Tekrar Dene 🌱
          </button>
        </div>
      </div>
    )
  }

  const currentStressLevel = getCurrentStressLevel(weeklyData?.records)
  const hasData = weeklyData?.records && weeklyData.records.length > 0

  return (
    <Layout title="saloMind - Dashboard">
      <div className="mx-auto max-w-6xl px-6 py-16 md:px-10">
        <div className="space-y-8">
          {/* Header */}
          <header className="text-center space-y-4">
            <h1 className="text-3xl font-semibold text-slate-900 sm:text-4xl">
              Ruhsal Denge Yolculuğunuz 🌱
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Örüntülerinizi anlamak büyümenize yardımcı olur. İşte zaman içindeki ruhsal denge yolculuğunuza nazik bir bakış.
            </p>
          </header>

          {/* Current and Weekly Summary Cards */}
          {hasData && (
            <div className="grid gap-6 md:grid-cols-2">
              {/* Current Status */}
              {currentStressLevel && (
                <div className={`rounded-3xl p-6 ${currentStressLevel.bgColor} border border-white/20 soft-shadow gentle-hover`}>
                  <div className="text-center space-y-3">
                    <h2 className="text-lg font-semibold text-slate-900">Mevcut Ruhsal Durumunuz</h2>
                    <div className={`text-3xl font-bold ${currentStressLevel.color}`}>
                      {currentStressLevel.level === 'Low' ? 'Dengeli 🌿' : 
                       currentStressLevel.level === 'Medium' ? 'Gergin 🌱' : 'Stresli 🌸'}
                    </div>
                    <p className="text-sm text-slate-600">
                      Son check-in'inize dayanarak. Unutmayın, tüm duygular geçerli ve geçicidir.
                    </p>
                  </div>
                </div>
              )}

              {/* Weekly Average */}
              {(() => {
                const weeklyAverage = getWeeklyAverage(weeklyData?.records)
                return weeklyAverage && (
                  <div className={`rounded-3xl p-6 ${weeklyAverage.bgColor} border border-white/20 soft-shadow gentle-hover`}>
                    <div className="text-center space-y-3">
                      <h2 className="text-lg font-semibold text-slate-900">Haftalık Ortalama Stres Düzeyi</h2>
                      <div className={`text-3xl font-bold ${weeklyAverage.color}`}>
                        {weeklyAverage.level === 'Düşük' ? 'Dengeli 🌿' : 
                         weeklyAverage.level === 'Orta' ? 'Gergin 🌱' : 'Stresli 🌸'}
                      </div>
                      <div className="text-sm text-slate-600">
                        <p>Ortalama Skor: <span className="font-medium">{weeklyAverage.average}/10</span></p>
                        <p className="mt-1">Son 7 günlük verilerinize dayanarak</p>
                      </div>
                    </div>
                  </div>
                )
              })()}
            </div>
          )}

          {/* Weekly Stress Chart */}
          <div className="rounded-3xl bg-white p-8 soft-shadow-lg gentle-hover">
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-xl font-semibold text-slate-900">Haftalık Stres Örüntünüz</h2>
                <p className="text-sm text-slate-600">
                  {hasData 
                    ? `Son yolculuğunuzdan ${weeklyData.records.length} check-in üzerinde düşünüyoruz`
                    : 'Check-in\'lerinize devam ettikçe ruhsal denge hikayeniz burada görünecek'
                  }
                </p>
              </div>
              
              <StressChart 
                data={weeklyData?.records || []} 
                height={chartConfig.height}
              />
              
              {hasData && (
                <div className="text-center">
                  <p className="text-xs text-slate-500">
                    Son 7 günlük ruhsal denge verileriniz
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Additional Information */}
          {!hasData && (
            <div className="text-center space-y-4">
              <div className="rounded-3xl bg-white p-8 soft-shadow-lg gentle-hover">
                <h3 className="text-lg font-semibold text-slate-900 mb-3">Ruhsal Denge Yolculuğunuza Başlayın 🌱</h3>
                <p className="text-slate-600 max-w-md mx-auto">
                  Her yolculuk tek bir adımla başlar. İlk ruhsal denge check-in'inizi yaptığınızda, benzersiz örüntülerinizi ve ihtiyaçlarınızı anlamaya başlamanıza yardımcı olacak verileriniz burada görünecek.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}

export default StressDashboard