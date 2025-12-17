import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'

/**
 * Layout Component
 * 
 * Provides consistent navigation and responsive layout structure
 * Implements requirements 6.1, 6.2, 6.3, 7.1 for accessibility and design
 */
function Layout({ children, showNavigation = true, title = 'saloMind' }) {
  const { user, isAuthenticated, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/')
    } catch (error) {
      console.error('Sign out failed:', error)
    }
  }

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
  }

  // Handle escape key to close mobile menu - Requirements 6.2 for keyboard navigation
  useEffect(() => {
    const handleEscapeKey = (event) => {
      if (event.key === 'Escape' && isMobileMenuOpen) {
        closeMobileMenu()
      }
    }

    if (isMobileMenuOpen) {
      document.addEventListener('keydown', handleEscapeKey)
      // Prevent body scroll when mobile menu is open
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.removeEventListener('keydown', handleEscapeKey)
      document.body.style.overflow = 'unset'
    }
  }, [isMobileMenuOpen])

  // Navigation items for authenticated users
  const navigationItems = [
    { name: 'Dashboard', href: '/dashboard', current: location.pathname === '/dashboard' },
  ]

  return (
    <div className="min-h-screen bg-saloGray">
      {/* Skip to main content link for accessibility - Requirements 6.1, 6.2 */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-slate-900 text-white px-4 py-2 rounded-md z-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2"
      >
        Ana içeriğe geç
      </a>

      {/* Navigation Header */}
      {showNavigation && (
        <nav 
          className="border-b border-white/60 bg-white/80 px-4 py-4 shadow-sm shadow-slate-900/5 backdrop-blur-md sm:px-6 lg:px-10"
          role="navigation"
          aria-label="Ana navigasyon"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between">
            {/* Logo/Brand - Requirements 7.1 for calming design */}
            <div className="flex items-center">
              <Link 
                to={isAuthenticated ? "/app" : "/"} 
                className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 rounded-md p-1 transition-colors hover:bg-slate-50"
                aria-label="saloMind ana sayfa"
              >
                <div className="flex flex-col">
                  <p className="text-base font-semibold uppercase tracking-[0.3em] text-slate-600 sm:text-lg lg:text-xl">
                    {title}
                  </p>
                  <p className="text-xs text-slate-500 hidden sm:block">Dijital sağlık</p>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation - Requirements 6.2 for keyboard navigation */}
            <div className="hidden md:flex md:items-center md:space-x-4 lg:space-x-6">
              {isAuthenticated && (
                <div className="flex space-x-2 lg:space-x-4">
                  {navigationItems.map((item) => (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                        item.current
                          ? 'bg-slate-100 text-slate-900'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                      aria-current={item.current ? 'page' : undefined}
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              )}
              
              {/* Desktop Auth Actions - Requirements 7.1 for calming design */}
              <div className="flex items-center gap-2 lg:gap-3">
                {isAuthenticated ? (
                  <>
                    <span className="text-sm text-slate-600 hidden lg:inline max-w-32 truncate" aria-label="Mevcut kullanıcı" title={user?.email || 'Kullanıcı'}>
                      {user?.email || 'Kullanıcı'}
                    </span>
                    <button
                      onClick={handleSignOut}
                      className="rounded-full border border-slate-200 px-3 py-2 lg:px-4 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                      aria-label="Hesabınızdan çıkış yapın"
                    >
                      Çıkış Yap
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/signin"
                      className="rounded-full border border-slate-200 px-3 py-2 lg:px-4 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                    >
                      Giriş Yap
                    </Link>
                    <Link
                      to="/signup"
                      className="rounded-full bg-slate-900 px-4 py-2 lg:px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                    >
                      Kayıt Ol
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Mobile menu button - Requirements 6.2 for keyboard navigation */}
            <div className="md:hidden">
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-md p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-slate-500 transition-colors"
                aria-controls="mobile-menu"
                aria-expanded={isMobileMenuOpen}
                aria-label={isMobileMenuOpen ? 'Ana menüyü kapat' : 'Ana menüyü aç'}
                onClick={toggleMobileMenu}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toggleMobileMenu()
                  }
                }}
              >
                <span className="sr-only">{isMobileMenuOpen ? 'Kapat' : 'Aç'} ana menü</span>
                {isMobileMenuOpen ? (
                  <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                ) : (
                  <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile menu - Requirements 6.2, 6.3 for accessibility and responsive design */}
          {isMobileMenuOpen && (
            <>
              {/* Mobile menu backdrop */}
              <div 
                className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 md:hidden"
                onClick={closeMobileMenu}
                aria-hidden="true"
              />
              <div className="md:hidden relative z-50" id="mobile-menu" role="menu" aria-labelledby="mobile-menu-button">
                <div className="space-y-1 px-2 pb-3 pt-2 sm:px-3 bg-white/95 backdrop-blur-sm border-t border-white/60 shadow-lg">
                {isAuthenticated && navigationItems.map((item) => (
                  <Link
                    key={item.name}
                    to={item.href}
                    role="menuitem"
                    className={`block px-3 py-2 rounded-md text-base font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                      item.current
                        ? 'bg-slate-100 text-slate-900'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                    aria-current={item.current ? 'page' : undefined}
                    onClick={closeMobileMenu}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        closeMobileMenu()
                      }
                    }}
                  >
                    {item.name}
                  </Link>
                ))}
                
                {/* Mobile Auth Actions - Requirements 6.2, 7.1 for accessibility and design */}
                <div className="border-t border-slate-200 pt-4 pb-3 mt-2">
                  {isAuthenticated ? (
                    <div className="space-y-3">
                      <div className="px-3">
                        <p className="text-sm text-slate-600 truncate" title={user?.email || 'User'}>
                          {user?.email || 'User'}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          handleSignOut()
                          closeMobileMenu()
                        }}
                        role="menuitem"
                        className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 transition-colors"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            handleSignOut()
                            closeMobileMenu()
                          }
                        }}
                      >
                        Çıkış Yap
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Link
                        to="/signin"
                        role="menuitem"
                        className="block px-3 py-2 rounded-md text-base font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 transition-colors"
                        onClick={closeMobileMenu}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            closeMobileMenu()
                          }
                        }}
                      >
                        Giriş Yap
                      </Link>
                      <Link
                        to="/signup"
                        role="menuitem"
                        className="block px-3 py-2 rounded-md text-base font-medium bg-slate-900 text-white hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 transition-colors"
                        onClick={closeMobileMenu}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            closeMobileMenu()
                          }
                        }}
                      >
                        Kayıt Ol
                      </Link>
                    </div>
                  )}
                </div>
                </div>
              </div>
            </>
          )}
        </nav>
      )}

      {/* Main Content - Requirements 6.1, 6.3 for semantic HTML and accessibility */}
      <main role="main" className="flex-1" id="main-content">
        {children}
      </main>
    </div>
  )
}

export default Layout