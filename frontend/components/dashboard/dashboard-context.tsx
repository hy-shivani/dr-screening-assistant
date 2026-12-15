'use client'

import { createContext, useContext } from 'react'
import type { MlHealthStatus, ScreeningsPayload, User } from '@/lib/api'

export interface DashboardContextValue {
  user: User
  token: string
  data: ScreeningsPayload | null
  dataLoading: boolean
  dataError: string
  mlHealth: MlHealthStatus
  refreshData: () => Promise<void>
  refreshMlHealth: () => Promise<void>
  updateUserState: (next: User) => void
  signOut: () => void
}

const DashboardContext = createContext<DashboardContextValue | null>(null)

export function DashboardProvider({
  value,
  children,
}: {
  value: DashboardContextValue
  children: React.ReactNode
}) {
  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  )
}

export function useDashboard() {
  const ctx = useContext(DashboardContext)
  if (!ctx) {
    throw new Error('useDashboard must be used within DashboardShell')
  }
  return ctx
}
