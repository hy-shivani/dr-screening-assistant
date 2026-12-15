'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, ScanEye } from 'lucide-react'
import { useDashboard } from '@/components/dashboard/dashboard-context'
import { ScreeningReport } from '@/components/dashboard/screening-report'
import { fetchScreeningById, type ScreeningRecord } from '@/lib/api'

export default function ScreeningResultDetailPage() {
  const params = useParams<{ id: string }>()
  const { token } = useDashboard()
  const [screening, setScreening] = useState<ScreeningRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!params?.id || !token) return
    setLoading(true)
    fetchScreeningById(token, params.id)
      .then((res) => setScreening(res.screening))
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Unable to load screening report.')
      )
      .finally(() => setLoading(false))
  }, [params?.id, token])

  if (loading) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-3">
        <ScanEye className="h-8 w-8 text-[#36A69A] animate-pulse" />
        <p className="text-sm text-[#75858B] dark:text-[#A9C2C9]">
          Loading clinical screening report…
        </p>
      </div>
    )
  }

  if (error || !screening) {
    return (
      <div className="rounded-3xl border border-border bg-card p-8 text-center space-y-4">
        <p className="font-display text-lg font-bold text-[#123F46] dark:text-white">
          {error || 'Screening report not found'}
        </p>
        <Link
          href="/dashboard/history"
          className="inline-flex items-center gap-2 rounded-full bg-[#123F46] dark:bg-[#36A69A] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#0D222B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Screening History
        </Link>
      </div>
    )
  }

  return <ScreeningReport screening={screening} />
}
