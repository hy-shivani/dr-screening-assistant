'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  HeartPulse,
  ScanEye,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useDashboard } from '@/components/dashboard/dashboard-context'
import { SeverityBadge } from '@/components/dashboard/severity-badge'
import { useTheme } from '@/components/theme-provider'

const DIST_COLORS = ['#36A69A', '#5BB8AD', '#E9AE52', '#E07D5A', '#D95C5C']

export default function DashboardOverviewPage() {
  const { user, data, dataLoading, mlHealth } = useDashboard()
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const stats = data?.stats || {
    totalScreenings: 0,
    normalResults: 0,
    drDetected: 0,
    demoScreenings: 0,
  }
  const screenings = data?.screenings || []
  const recentScreenings = screenings.slice(0, 5)
  const trends = data?.screeningTrends || []
  const distribution = data?.classificationDistribution || []

  const gridStroke = isDark ? 'rgba(221, 243, 234, 0.1)' : 'rgba(18, 63, 70, 0.08)'
  const axisColor = isDark ? '#9BB4BC' : '#75858B'
  const tooltipStyle = {
    backgroundColor: isDark ? '#142D3A' : '#FFFFFF',
    borderColor: isDark ? 'rgba(221, 243, 234, 0.16)' : 'rgba(18, 63, 70, 0.12)',
    borderRadius: '14px',
    color: isDark ? '#FFFFFF' : '#123F46',
    fontSize: '12px',
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative overflow-hidden rounded-3xl bg-[#123F46] dark:bg-[#123F46] text-white p-6 sm:p-8 shadow-lg"
      >
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#36A69A]/25 blur-2xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#DDF3EA]">
              <HeartPulse className="h-3.5 w-3.5 text-[#36A69A]" />
              {user.clinic || 'Retinova Screening Clinic'}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Welcome back, {user.name}
            </h2>
            <p className="text-sm text-[#DDF3EA]/80">
              Monitor diabetic retinopathy screenings, review AI classification trends, and launch
              new fundus image assessments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/screening"
              className="inline-flex items-center gap-2 rounded-full bg-[#36A69A] px-6 py-3 text-sm font-semibold text-[#0D222B] hover:bg-[#49BDB0] transition-colors shadow-md"
            >
              <ScanEye className="h-4 w-4" />
              Start New Screening
            </Link>
            <Link
              href="/dashboard/history"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
            >
              View History
            </Link>
          </div>
        </div>
      </motion.section>

      {/* KPI Metrics Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Total Screenings',
            value: dataLoading ? '—' : stats.totalScreenings,
            sub: 'Saved retinal evaluations',
            icon: ScanEye,
            accent: 'bg-[#DDF3EA] dark:bg-[#36A69A]/20 text-[#123F46] dark:text-[#DDF3EA]',
          },
          {
            label: 'Normal Results',
            value: dataLoading ? '—' : stats.normalResults,
            sub: 'Classified as No DR',
            icon: CheckCircle2,
            accent: 'bg-[#DDF3EA] dark:bg-[#36A69A]/20 text-[#36A69A]',
          },
          {
            label: 'DR Detected',
            value: dataLoading ? '—' : stats.drDetected,
            sub: 'Mild to Proliferative DR',
            icon: Activity,
            accent: 'bg-[#FEF4E1] dark:bg-[#E9AE52]/20 text-[#E9AE52]',
          },
          {
            label: 'ML Service Status',
            value: mlHealth.online ? 'Online' : 'Standby',
            sub: mlHealth.online
              ? `${mlHealth.classifierLoaded ? 'DenseNet121' : 'Demo'} · ${
                  mlHealth.resnet50Loaded ? 'ResNet50' : 'ResNet N/A'
                }`
              : 'Connect ML service',
            icon: ShieldCheck,
            accent: 'bg-[#EBF4F6] dark:bg-[#123F46] text-[#123F46] dark:text-[#36A69A]',
          },
        ].map((card, idx) => {
          const Icon = card.icon
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="rounded-3xl border border-border bg-card p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#75858B] dark:text-[#A9C2C9]">
                  {card.label}
                </span>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.85} />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-[#123F46] dark:text-white">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-[#75858B] dark:text-[#9BB4BC]">{card.sub}</p>
            </motion.div>
          )
        })}
      </div>

      {/* Charts Row: Screening Trends & DR Classification Distribution */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display text-lg font-bold text-[#123F46] dark:text-white">
                Screening Trends
              </h3>
              <p className="text-xs text-[#75858B] dark:text-[#A9C2C9]">
                Daily normal vs. DR detected screenings from your records
              </p>
            </div>
          </div>

          {trends.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trends}>
                  <defs>
                    <linearGradient id="normalGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#36A69A" stopOpacity={0.38} />
                      <stop offset="95%" stopColor="#36A69A" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="drGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E9AE52" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#E9AE52" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="label" stroke={axisColor} fontSize={11} />
                  <YAxis allowDecimals={false} stroke={axisColor} fontSize={11} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area
                    type="monotone"
                    dataKey="normal"
                    name="Normal (No DR)"
                    stroke="#36A69A"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#normalGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="drDetected"
                    name="DR Detected"
                    stroke="#E9AE52"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#drGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border p-6 text-center">
              <CalendarDays className="h-8 w-8 text-[#36A69A]/70 mb-2" />
              <p className="text-sm font-semibold text-[#123F46] dark:text-white">
                No screening trend data yet
              </p>
              <p className="mt-1 text-xs text-[#75858B] dark:text-[#9BB4BC] max-w-xs">
                Run your first retinal fundus screening to populate live clinical trend charts.
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-5">
            <h3 className="font-display text-lg font-bold text-[#123F46] dark:text-white">
              DR Classification Distribution
            </h3>
            <p className="text-xs text-[#75858B] dark:text-[#A9C2C9]">
              Breakdown across all five clinical classifications
            </p>
          </div>

          {distribution.some((d) => d.count > 0) ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distribution} margin={{ left: -12, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis
                    dataKey="name"
                    stroke={axisColor}
                    fontSize={10}
                    tickFormatter={(val: string) =>
                      val.replace('Proliferative DR (PDR)', 'PDR').replace(' NPDR', '')
                    }
                  />
                  <YAxis allowDecimals={false} stroke={axisColor} fontSize={11} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="count" name="Screenings" radius={[8, 8, 0, 0]}>
                    {distribution.map((entry, idx) => (
                      <Cell key={entry.key} fill={DIST_COLORS[idx % DIST_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border p-6 text-center">
              <Eye className="h-8 w-8 text-[#36A69A]/70 mb-2" />
              <p className="text-sm font-semibold text-[#123F46] dark:text-white">
                No classifications recorded yet
              </p>
              <p className="mt-1 text-xs text-[#75858B] dark:text-[#9BB4BC]">
                Distribution counts update automatically after each model inference.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Recent Screenings & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#123F46] dark:text-white">
                Recent Screenings
              </h3>
              <p className="text-xs text-[#75858B] dark:text-[#A9C2C9]">
                Latest retinal fundus evaluations saved to your clinic workspace
              </p>
            </div>
            <Link
              href="/dashboard/history"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#36A69A] hover:underline"
            >
              All History
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentScreenings.length > 0 ? (
            <div className="divide-y divide-border">
              {recentScreenings.map((item) => (
                <Link
                  key={item.id}
                  href={`/dashboard/results/${item.id}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 hover:bg-muted/40 rounded-xl px-2 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {item.originalImageDataUrl ? (
                      <img
                        src={item.originalImageDataUrl}
                        alt={item.patientName}
                        className="h-11 w-11 rounded-xl object-cover bg-black shrink-0 border border-border"
                      />
                    ) : (
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DDF3EA] dark:bg-[#123F46] text-[#36A69A]">
                        <ScanEye className="h-5 w-5" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#123F46] dark:text-white">
                        {item.patientName}{' '}
                        <span className="text-xs font-normal text-[#75858B] dark:text-[#9BB4BC]">
                          ({item.patientId})
                        </span>
                      </p>
                      <p className="text-xs text-[#75858B] dark:text-[#9BB4BC]">
                        {item.classificationName} · {item.model} · {item.eyeSide}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <SeverityBadge
                      predictedClass={item.predictedClass}
                      predictedLabel={item.predictedLabel}
                      mode={item.mode}
                    />
                    <ArrowRight className="h-4 w-4 text-[#75858B]" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center">
              <p className="text-sm font-semibold text-[#123F46] dark:text-white">
                No screenings completed yet
              </p>
              <p className="mt-1 text-xs text-[#75858B] dark:text-[#9BB4BC]">
                Upload a retinal fundus image to generate your first AI screening report.
              </p>
              <Link
                href="/dashboard/screening"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#123F46] dark:bg-[#36A69A] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#0D222B]"
              >
                <ScanEye className="h-4 w-4" />
                New Screening
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="font-display text-lg font-bold text-[#123F46] dark:text-white">
              Recent Activity
            </h3>
            <p className="text-xs text-[#75858B] dark:text-[#A9C2C9]">
              Timeline of latest patient screenings
            </p>
          </div>

          {recentScreenings.length > 0 ? (
            <div className="space-y-4">
              {recentScreenings.map((item) => (
                <div key={item.id} className="flex items-start gap-3">
                  <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#DDF3EA] dark:bg-[#123F46] text-[#123F46] dark:text-[#36A69A]">
                    <UserRound className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#123F46] dark:text-white truncate">
                      {item.patientId} · {item.classificationName}
                    </p>
                    <p className="text-[11px] text-[#75858B] dark:text-[#9BB4BC] flex items-center gap-1 mt-0.5">
                      <Clock className="h-3 w-3" />
                      {new Date(item.createdAt).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#75858B] dark:text-[#9BB4BC] py-6 text-center">
              Activity updates will appear here as screenings are performed.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
