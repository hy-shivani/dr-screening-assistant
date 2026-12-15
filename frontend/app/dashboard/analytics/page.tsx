'use client'

import Link from 'next/link'
import { ChartNoAxesCombined, ScanEye } from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useDashboard } from '@/components/dashboard/dashboard-context'
import { useTheme } from '@/components/theme-provider'

const STAGE_COLORS = ['#36A69A', '#5BB8AD', '#E9AE52', '#E07D5A', '#D95C5C']

export default function AnalyticsPage() {
  const { data } = useDashboard()
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const stats = data?.stats || {
    totalScreenings: 0,
    normalResults: 0,
    drDetected: 0,
    demoScreenings: 0,
  }
  const trends = data?.screeningTrends || []
  const distribution = data?.classificationDistribution || []

  const splitData = [
    { name: 'Normal (No DR)', value: stats.normalResults, color: '#36A69A' },
    { name: 'DR Detected', value: stats.drDetected, color: '#E9AE52' },
    { name: 'Demo Mode', value: stats.demoScreenings, color: '#75858B' },
  ].filter((item) => item.value > 0)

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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#123F46] dark:text-white">
            Screening Analytics
          </h2>
          <p className="text-sm text-[#75858B] dark:text-[#A9C2C9]">
            Live insights computed directly from your stored retinal screening records.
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

      {stats.totalScreenings === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center space-y-3">
          <ChartNoAxesCombined className="mx-auto h-10 w-10 text-[#36A69A]/70" />
          <p className="font-display text-lg font-bold text-[#123F46] dark:text-white">
            Analytics will populate after your first screening
          </p>
          <p className="text-xs text-[#75858B] dark:text-[#9BB4BC] max-w-md mx-auto">
            RETINOVA visualizes real backend screening trends, DR class distribution, and normal
            versus detected ratios without fabricated demo data.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h3 className="font-display text-lg font-bold text-[#123F46] dark:text-white mb-1">
              Volume Over Time
            </h3>
            <p className="text-xs text-[#75858B] dark:text-[#A9C2C9] mb-5">
              Total screenings per date
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trends}>
                  <defs>
                    <linearGradient id="analyticsTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#36A69A" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#36A69A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="label" stroke={axisColor} fontSize={11} />
                  <YAxis allowDecimals={false} stroke={axisColor} fontSize={11} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area
                    type="monotone"
                    dataKey="total"
                    name="Total Screenings"
                    stroke="#36A69A"
                    strokeWidth={2.5}
                    fill="url(#analyticsTotal)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h3 className="font-display text-lg font-bold text-[#123F46] dark:text-white mb-1">
              Outcome Breakdown
            </h3>
            <p className="text-xs text-[#75858B] dark:text-[#A9C2C9] mb-5">
              Normal vs. DR detected screenings
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={splitData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={95}
                    paddingAngle={4}
                  >
                    {splitData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-12 rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h3 className="font-display text-lg font-bold text-[#123F46] dark:text-white mb-1">
              Five-Stage Classification Counts
            </h3>
            <p className="text-xs text-[#75858B] dark:text-[#A9C2C9] mb-5">
              Distribution across No DR, Mild NPDR, Moderate NPDR, Severe NPDR, and Proliferative DR (PDR)
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="name" stroke={axisColor} fontSize={11} />
                  <YAxis allowDecimals={false} stroke={axisColor} fontSize={11} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="count" name="Screenings" radius={[10, 10, 0, 0]}>
                    {distribution.map((entry, idx) => (
                      <Cell key={entry.key} fill={STAGE_COLORS[idx % STAGE_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
