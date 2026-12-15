'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CalendarDays, ScanEye, Search, UserRound } from 'lucide-react'
import { useDashboard } from '@/components/dashboard/dashboard-context'
import { SeverityBadge } from '@/components/dashboard/severity-badge'

export default function PatientRecordsPage() {
  const { data, dataLoading } = useDashboard()
  const [query, setQuery] = useState('')

  const patients = data?.patients || []

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return patients
    return patients.filter(
      (p) =>
        p.patientId.toLowerCase().includes(q) ||
        p.patientName.toLowerCase().includes(q) ||
        p.latestClassification.toLowerCase().includes(q)
    )
  }, [patients, query])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#123F46] dark:text-white">
            Patient Records
          </h2>
          <p className="text-sm text-[#75858B] dark:text-[#A9C2C9]">
            Patient profiles aggregated from your saved retinal screenings.
          </p>
        </div>

        <Link
          href="/dashboard/screening"
          className="inline-flex items-center gap-2 rounded-full bg-[#123F46] dark:bg-[#36A69A] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#0D222B]"
        >
          <ScanEye className="h-4 w-4" />
          Screen Patient
        </Link>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#75858B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patients by ID, name, or latest result..."
            className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-2.5 text-xs text-foreground placeholder:text-[#75858B]/70 focus:border-[#36A69A] focus:outline-none"
          />
        </div>
      </div>

      {dataLoading ? (
        <div className="rounded-3xl border border-border bg-card p-10 text-center text-sm text-[#75858B]">
          Loading patient records…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center space-y-3">
          <UserRound className="mx-auto h-9 w-9 text-[#36A69A]/70" />
          <p className="font-display text-lg font-bold text-[#123F46] dark:text-white">
            No patient records found
          </p>
          <p className="text-xs text-[#75858B] dark:text-[#9BB4BC]">
            Patient records are automatically created when you complete a retinal screening with a
            Patient ID.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((patient) => (
            <div
              key={patient.patientId}
              className="rounded-3xl border border-border bg-card p-6 shadow-sm hover:border-[#36A69A]/50 transition-colors flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DDF3EA] dark:bg-[#123F46] text-[#123F46] dark:text-[#36A69A]">
                      <UserRound className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-[#123F46] dark:text-white">
                        {patient.patientName}
                      </h3>
                      <p className="text-xs font-medium text-[#36A69A]">{patient.patientId}</p>
                    </div>
                  </div>
                  <SeverityBadge
                    predictedClass={patient.latestClass}
                    predictedLabel={patient.latestClassification}
                    mode={patient.latestMode}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#F5F8F7] dark:bg-[#142D3A] p-3 text-xs">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#75858B] dark:text-[#9BB4BC] block">
                      Total Visits
                    </span>
                    <strong className="text-[#123F46] dark:text-white">
                      {patient.totalScreenings}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#75858B] dark:text-[#9BB4BC] block">
                      Latest Finding
                    </span>
                    <strong className="text-[#123F46] dark:text-white truncate block">
                      {patient.latestClassification}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-4 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#75858B] dark:text-[#9BB4BC]">
                  <CalendarDays className="h-3.5 w-3.5 text-[#36A69A]" />
                  {new Date(patient.lastScreenedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>

                <Link
                  href={`/dashboard/results/${patient.latestScreeningId}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#36A69A] hover:underline"
                >
                  Latest Report
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
