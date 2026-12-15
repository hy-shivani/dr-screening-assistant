'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ScanEye, Search, Trash2 } from 'lucide-react'
import { useDashboard } from '@/components/dashboard/dashboard-context'
import { SeverityBadge } from '@/components/dashboard/severity-badge'
import { deleteScreeningRecord } from '@/lib/api'

export default function ScreeningHistoryPage() {
  const { token, data, dataLoading, refreshData } = useDashboard()
  const [query, setQuery] = useState('')
  const [stageFilter, setStageFilter] = useState('ALL')
  const [busyId, setBusyId] = useState<string | null>(null)

  const screenings = data?.screenings || []

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return screenings.filter((item) => {
      const matchesQuery =
        !q ||
        item.patientId.toLowerCase().includes(q) ||
        item.patientName.toLowerCase().includes(q) ||
        item.classificationName.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q)
      const matchesStage =
        stageFilter === 'ALL' || item.classificationName === stageFilter
      return matchesQuery && matchesStage
    })
  }, [screenings, query, stageFilter])

  async function handleDelete(id: string) {
    setBusyId(id)
    try {
      await deleteScreeningRecord(token, id)
      await refreshData()
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#123F46] dark:text-white">
            Screening History
          </h2>
          <p className="text-sm text-[#75858B] dark:text-[#A9C2C9]">
            Review past retinal fundus analyses, Grad-CAM visualizations, and patient reports.
          </p>
        </div>

        <Link
          href="/dashboard/screening"
          className="inline-flex items-center gap-2 rounded-full bg-[#123F46] dark:bg-[#36A69A] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#0D222B]"
        >
          <ScanEye className="h-4 w-4" />
          New Screening
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between rounded-2xl border border-border bg-card p-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#75858B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by Patient ID, name, classification, or model..."
            className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-2.5 text-xs text-foreground placeholder:text-[#75858B]/70 focus:border-[#36A69A] focus:outline-none"
          />
        </div>

        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="rounded-xl border border-input bg-background px-3.5 py-2.5 text-xs font-semibold text-foreground focus:border-[#36A69A] focus:outline-none"
        >
          <option value="ALL">All Classifications</option>
          <option value="No DR">No DR</option>
          <option value="Mild NPDR">Mild NPDR</option>
          <option value="Moderate NPDR">Moderate NPDR</option>
          <option value="Severe NPDR">Severe NPDR</option>
          <option value="Proliferative DR (PDR)">Proliferative DR (PDR)</option>
        </select>
      </div>

      {/* Table / Cards */}
      {dataLoading ? (
        <div className="rounded-3xl border border-border bg-card p-10 text-center text-sm text-[#75858B]">
          Loading screening history…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center space-y-3">
          <ScanEye className="mx-auto h-9 w-9 text-[#36A69A]/70" />
          <p className="font-display text-lg font-bold text-[#123F46] dark:text-white">
            No matching screening records
          </p>
          <p className="text-xs text-[#75858B] dark:text-[#9BB4BC]">
            {screenings.length === 0
              ? 'Run your first retinal fundus screening to start building history.'
              : 'Try adjusting your search query or classification filter.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-muted/50 text-[11px] uppercase tracking-wider text-[#75858B] dark:text-[#9BB4BC]">
                <tr>
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-5 py-3.5">Eye</th>
                  <th className="px-5 py-3.5">Model</th>
                  <th className="px-5 py-3.5">Classification</th>
                  <th className="px-5 py-3.5">Severity</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {item.originalImageDataUrl ? (
                          <img
                            src={item.originalImageDataUrl}
                            alt={item.patientName}
                            className="h-10 w-10 rounded-lg object-cover bg-black shrink-0"
                          />
                        ) : (
                          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#DDF3EA] dark:bg-[#123F46] text-[#36A69A]">
                            <ScanEye className="h-4 w-4" />
                          </span>
                        )}
                        <div>
                          <p className="font-bold text-[#123F46] dark:text-white">
                            {item.patientName}
                          </p>
                          <p className="text-[11px] text-[#75858B] dark:text-[#9BB4BC]">
                            {item.patientId}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[#75858B] dark:text-[#A9C2C9]">
                      {item.eyeSide}
                    </td>
                    <td className="px-5 py-4 font-medium text-[#123F46] dark:text-[#DDF3EA]">
                      {item.model}
                    </td>
                    <td className="px-5 py-4 font-bold text-[#123F46] dark:text-white">
                      {item.classificationName}
                      {typeof item.confidence === 'number' && item.mode === 'model' && (
                        <span className="ml-1.5 text-[11px] font-normal text-[#36A69A]">
                          ({(item.confidence * 100).toFixed(1)}%)
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <SeverityBadge
                        predictedClass={item.predictedClass}
                        predictedLabel={item.predictedLabel}
                        mode={item.mode}
                      />
                    </td>
                    <td className="px-5 py-4 text-[#75858B] dark:text-[#9BB4BC]">
                      {new Date(item.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/dashboard/results/${item.id}`}
                          className="inline-flex items-center gap-1 rounded-full bg-[#DDF3EA] dark:bg-[#123F46] px-3 py-1.5 font-semibold text-[#123F46] dark:text-[#DDF3EA] hover:bg-[#36A69A] hover:text-white transition-colors"
                        >
                          Report
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleDelete(item.id)}
                          aria-label={`Delete screening ${item.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#75858B] hover:bg-[#D95C5C]/15 hover:text-[#D95C5C] transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
