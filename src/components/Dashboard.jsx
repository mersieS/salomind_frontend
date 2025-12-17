import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Layout from './Layout'
import ApiService from '../services/apiService'

export function Dashboard() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()
  const [canCreateToday, setCanCreateToday] = useState(true)
  const [availabilityLoading, setAvailabilityLoading] = useState(true)

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/signin', { replace: true })
    }
  }, [isAuthenticated, isLoading, navigate])

  // Check if user can create a stress record today
  useEffect(() => {
    const checkAvailability = async () => {
      if (!user?.id) return
      
      try {
        setAvailabilityLoading(true)
        const response = await ApiService.checkAvailability(user.id)
        setCanCreateToday(response.can_create_today)
      } catch (error) {
        console.error('Error checking availability:', error)
        // On error, allow the user to try (fail gracefully)
        setCanCreateToday(true)
      } finally {
        setAvailabilityLoading(false)
      }
    }

    if (user?.id) {
      checkAvailability()
    }
  }, [user?.id])

  if (isLoading) {
    return (
      <div className="min-h-screen calming-gradient flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="calm-spinner h-12 w-12 mx-auto"></div>
          <p className="text-slate-600 gentle-pulse">Ruhsal denge alanınız hazırlanıyor...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return null
  }

  return (
    <Layout title="saloMind">
      {/* Main Dashboard Content */}
      <div className="mx-auto max-w-6xl px-6 py-16 md:px-10" data-testid="dashboard">
        <div className="space-y-8">
          {/* TEST BUTONU - EN ÜST */}
          <div className="text-center mb-8">
            <button
              onClick={() => navigate('/stress-record/create')}
              className="px-8 py-4 bg-red-600 text-white text-xl font-bold rounded-full hover:bg-red-700 transition-all duration-200 shadow-lg"
            >
              🚨 TEST BUTONU - STRES FORMU 🚨
            </button>
          </div>

          {/* Welcome Section */}
          <header className="text-center space-y-4">
            <h1 className="text-3xl font-semibold text-slate-900 sm:text-4xl">
              Tekrar hoş geldiniz! 🌱
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Burada olmanız güzel. Ruhsal denge yolculuğunuz önemli ve kendinizi anlamaya yönelik attığınız her adım değerli.
            </p>
          </header>

          {/* User Information Card */}
          <div className="rounded-3xl bg-white p-8 soft-shadow-lg gentle-hover">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-slate-900">Hesap Bilgileriniz</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-600">E-posta</label>
                  <p className="text-slate-900 font-medium" data-testid="dashboard-user-email">
                    {user.email}
                  </p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-600">Kullanıcı ID</label>
                  <p className="text-slate-900 font-medium" data-testid="dashboard-user-id">
                    #{user.id}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-3xl bg-white p-6 soft-shadow gentle-hover">
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-saloBlue/70">
                  <svg className="h-6 w-6 text-slate-900" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                  </svg>
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-slate-900">Ruhsal Denge Check-in</h3>
                  <p className="text-sm text-slate-600">Günlük ruhsal denge yolculuğunuzu kaydedin ve takip edin</p>
                </div>
                
                {availabilityLoading ? (
                  <div className="flex items-center justify-center py-2">
                    <div className="calm-spinner h-4 w-4"></div>
                  </div>
                ) : canCreateToday ? (
                  <button
                    onClick={() => navigate('/stress-record/create')}
                    className="w-full px-4 py-2 bg-slate-900 text-white rounded-full hover:bg-slate-800 transition-all duration-200 transform hover:-translate-y-0.5 soft-glow text-sm"
                  >
                    Bugünkü Check-in'i Başlat 🌱
                  </button>
                ) : (
                  <div className="text-center py-2">
                    <p className="text-sm text-slate-500">✅ Bugünkü check-in'iniz tamamlandı</p>
                    <p className="text-xs text-slate-400 mt-1">Yarın tekrar gelebilirsiniz</p>
                  </div>
                )}
              </div>
            </div>

            <div 
              className="rounded-3xl bg-white p-6 soft-shadow gentle-hover cursor-pointer"
              onClick={() => navigate('/stress-dashboard')}
            >
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-saloMint/80">
                  <svg className="h-6 w-6 text-slate-900" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                  </svg>
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-slate-900">Ruhsal Denge İçgörüleri</h3>
                  <p className="text-sm text-slate-600">Örüntülerinizi anlayın ve nazik rehberlik alın</p>
                </div>
                <button className="w-full px-4 py-2 bg-saloMint/20 text-slate-700 rounded-full hover:bg-saloMint/30 transition-all duration-200 text-sm">
                  İçgörüleri Görüntüle 📊
                </button>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 soft-shadow gentle-hover">
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
                  <svg className="h-6 w-6 text-slate-900" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                  </svg>
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-slate-900">Farkındalık Anları</h3>
                  <p className="text-sm text-slate-600">Nefes egzersizleri ve nazik farkındalık uygulamaları</p>
                </div>
                <button className="w-full px-4 py-2 bg-slate-100 text-slate-600 rounded-full hover:bg-slate-200 transition-all duration-200 text-sm">
                  Yakında Gelecek 🧘‍♀️
                </button>
              </div>
            </div>
          </div>

          {/* Test Butonu */}
          <div className="text-center">
            <button
              onClick={() => navigate('/stress-record/create')}
              className="px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-all duration-200 font-medium"
            >
              🧪 Test: Stres Formu Doldur
            </button>
          </div>

          {/* Status Message */}
          <div className="text-center supportive-message rounded-2xl p-4">
            <p className="text-sm text-slate-600">
              Unutmayın: Ruhsal denge yolculuğunuz size özeldir. Her küçük adım önemlidir ve bu yolda sizi desteklemek için buradayız. 🌱
            </p>
          </div>
        </div>
      </div>
    </Layout>
  )
}