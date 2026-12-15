'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ScanEye } from 'lucide-react'
import { AuthView } from '@/components/auth-view'
import { authRequest, clearSession, getStoredToken } from '@/lib/api'

export default function LoginPage() {
  const router = useRouter()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const token = getStoredToken()
    if (!token) {
      setChecking(false)
      return
    }
    authRequest('/me', undefined, token)
      .then(() => {
        router.replace('/dashboard')
      })
      .catch(() => {
        clearSession()
        setChecking(false)
      })
  }, [router])

  if (checking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background text-foreground">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DDF3EA] dark:bg-[#123F46] text-[#123F46] dark:text-[#36A69A]">
          <ScanEye className="h-6 w-6 animate-pulse" />
        </span>
        <p className="text-sm font-medium text-[#75858B] dark:text-[#A9C2C9]">
          Verifying clinical session…
        </p>
      </div>
    )
  }

  return (
    <AuthView
      onAuthenticated={() => {
        router.push('/dashboard')
      }}
    />
  )
}
