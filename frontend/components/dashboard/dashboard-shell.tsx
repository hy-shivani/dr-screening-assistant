'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  ChartNoAxesCombined,
  Clock,
  LayoutDashboard,
  LogOut,
  Menu,
  ScanEye,
  Settings,
  UserRound,
  X,
} from 'lucide-react'
import { AuthView } from '@/components/auth-view'
import { RetinovaLogo } from '@/components/retinova-logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { DashboardProvider } from '@/components/dashboard/dashboard-context'
import {
  authRequest,
  clearSession,
  fetchMlHealth,
  fetchScreenings,
  getStoredToken,
  USER_KEY,
  type MlHealthStatus,
  type ScreeningsPayload,
  type User,
} from '@/lib/api'

const SIDEBAR_ITEMS = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'New Screening', href: '/dashboard/screening', icon: ScanEye },
  { label: 'Screening History', href: '/dashboard/history', icon: Clock },
  { label: 'Patient Records', href: '/dashboard/patients', icon: UserRound },
  { label: 'Analytics', href: '/dashboard/analytics', icon: ChartNoAxesCombined },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
]

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [sessionLoading, setSessionLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [data, setData] = useState<ScreeningsPayload | null>(null)
  const [dataLoading, setDataLoading] = useState(false)
  const [dataError, setDataError] = useState('')
  const [mlHealth, setMlHealth] = useState<MlHealthStatus>({ online: false })

  const refreshData = useCallback(async (activeToken?: string | null) => {
    const tok = activeToken ?? token
    if (!tok) return
    setDataLoading(true)
    setDataError('')
    try {
      const payload = await fetchScreenings(tok)
      setData(payload)
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to load screenings.')
    } finally {
      setDataLoading(false)
    }
  }, [token])

  const refreshMlHealth = useCallback(async () => {
    const status = await fetchMlHealth()
    setMlHealth(status)
  }, [])

  useEffect(() => {
    const stored = getStoredToken()
    if (!stored) {
      setSessionLoading(false)
      return
    }
    authRequest('/me', undefined, stored)
      .then((res) => {
        setUser(res.user)
        setToken(stored)
      })
      .catch(() => {
        clearSession()
      })
      .finally(() => setSessionLoading(false))
  }, [])

  useEffect(() => {
    if (token && user) {
      refreshData(token)
      refreshMlHealth()
    }
  }, [token, user, refreshData, refreshMlHealth])

  function handleAuthenticated(nextUser: User, nextToken: string) {
    setUser(nextUser)
    setToken(nextToken)
  }

  function updateUserState(next: User) {
    setUser(next)
    try {
      sessionStorage.setItem(USER_KEY, JSON.stringify(next))
    } catch {
      // ignore storage errors
    }
  }

  function signOut() {
    clearSession()
    setUser(null)
    setToken(null)
    setData(null)
  }

  if (sessionLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background text-foreground">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DDF3EA] dark:bg-[#123F46] text-[#123F46] dark:text-[#36A69A]">
          <ScanEye className="h-6 w-6 animate-pulse" />
        </span>
        <p className="text-sm font-medium text-[#75858B] dark:text-[#A9C2C9]">
          Loading RETINOVA clinical workspace…
        </p>
      </div>
    )
  }

  if (!user || !token) {
    return <AuthView onAuthenticated={handleAuthenticated} />
  }

  const activeNavLabel =
    SIDEBAR_ITEMS.find((item) =>
      item.href === '/dashboard'
        ? pathname === '/dashboard'
        : pathname.startsWith(item.href)
    )?.label ||
    (pathname.startsWith('/dashboard/results') ? 'Screening Report' : 'Workspace')

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#123F46] dark:bg-[#0F2430] text-white p-5">
      <div>
        <div className="flex items-center justify-between pb-6 border-b border-white/10">
          <RetinovaLogo inverse href="/" showTagline />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-white/70 hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Dashboard Sidebar" className="mt-6 space-y-1.5">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#36A69A] text-[#0D222B] font-semibold shadow-sm'
                    : 'text-[#DDF3EA]/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.85} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="space-y-4 pt-6 border-t border-white/10">
        {/* Live ML Service Status Card */}
        <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-3.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#DDF3EA] flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 text-[#36A69A]" />
              ML Inference
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                mlHealth.online
                  ? 'bg-[#36A69A]/25 text-[#DDF3EA]'
                  : 'bg-[#E9AE52]/25 text-[#F6CB7F]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  mlHealth.online ? 'bg-[#36A69A]' : 'bg-[#E9AE52]'
                }`}
              />
              {mlHealth.online ? 'Connected' : 'Offline'}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-[#DDF3EA]/65 leading-snug">
            {mlHealth.online
              ? `${mlHealth.classifierLoaded ? 'DenseNet121 Ready' : 'DenseNet Demo'} · ${
                  mlHealth.resnet50Loaded ? 'ResNet50 Ready' : 'ResNet50 N/A'
                }`
              : 'Start backend & ML service for live inference'}
          </p>
        </div>

        {/* User Profile & Sign Out */}
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/[0.06] px-3.5 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">{user.name}</p>
            <p className="truncate text-[10px] text-[#DDF3EA]/70">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={signOut}
            title="Sign out"
            aria-label="Sign out"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#DDF3EA]/80 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.85} />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <DashboardProvider
      value={{
        user,
        token,
        data,
        dataLoading,
        dataError,
        mlHealth,
        refreshData: () => refreshData(token),
        refreshMlHealth,
        updateUserState,
        signOut,
      }}
    >
      <div className="min-h-screen flex bg-background text-foreground">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen no-print border-r border-border">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 lg:hidden flex"
            >
              <div
                className="fixed inset-0 bg-black/50 backdrop-blur-xs"
                onClick={() => setMobileMenuOpen(false)}
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl"
              >
                {sidebarContent}
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Workspace Column */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/85 px-4 sm:px-6 lg:px-8 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-foreground"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#36A69A]">
                  RETINOVA Clinical Workspace
                </p>
                <h1 className="font-display text-base sm:text-lg font-bold text-[#123F46] dark:text-white leading-tight">
                  {activeNavLabel}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/dashboard/screening"
                className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#123F46] dark:bg-[#36A69A] px-4 py-2 text-xs font-semibold text-white dark:text-[#0D222B] hover:bg-[#142D3A] dark:hover:bg-[#49BDB0] transition-colors"
              >
                <ScanEye className="h-3.5 w-3.5" />
                New Screening
              </Link>
              <ThemeToggle />
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </DashboardProvider>
  )
}
