'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Activity, CheckCircle2, Moon, RefreshCw, Sun } from 'lucide-react'
import { useDashboard } from '@/components/dashboard/dashboard-context'
import { useTheme } from '@/components/theme-provider'
import { DEFAULT_MODEL_KEY, updateProfile, type ScreeningModel } from '@/lib/api'

export default function SettingsPage() {
  const { user, token, mlHealth, refreshMlHealth, updateUserState } = useDashboard()
  const { theme, setTheme } = useTheme()

  const [name, setName] = useState(user.name || '')
  const [clinic, setClinic] = useState(user.clinic || 'Retinova Screening Clinic')
  const [role, setRole] = useState(user.role || 'Clinical Screening Specialist')
  const [defaultModel, setDefaultModel] = useState<ScreeningModel>('densenet')

  const [saving, setSaving] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DEFAULT_MODEL_KEY)
      if (saved === 'resnet50' || saved === 'densenet') {
        setDefaultModel(saved)
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  function handleModelChange(next: ScreeningModel) {
    setDefaultModel(next)
    try {
      localStorage.setItem(DEFAULT_MODEL_KEY, next)
    } catch {
      // ignore storage errors
    }
  }

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setStatusMessage('')
    setError('')
    try {
      const res = await updateProfile(token, { name, clinic, role })
      updateUserState(res.user)
      setStatusMessage('Clinician profile settings saved.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#123F46] dark:text-white">
          Workspace Settings
        </h2>
        <p className="text-sm text-[#75858B] dark:text-[#A9C2C9]">
          Configure your clinical profile, appearance mode, default AI backbone, and service
          health.
        </p>
      </div>

      {/* Profile Settings */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-5"
      >
        <h3 className="font-display text-lg font-bold text-[#123F46] dark:text-white">
          Clinician &amp; Clinic Profile
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-[#36A69A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={user.email}
              className="w-full rounded-xl border border-input bg-muted px-3.5 py-2.5 text-sm text-muted-foreground cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-1.5">
              Clinic / Department
            </label>
            <input
              type="text"
              value={clinic}
              onChange={(e) => setClinic(e.target.value)}
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-[#36A69A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-1.5">
              Clinical Role
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-[#36A69A] focus:outline-none"
            />
          </div>
        </div>

        {statusMessage && (
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#DDF3EA] dark:bg-[#36A69A]/20 px-4 py-2.5 text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA]">
            <CheckCircle2 className="h-4 w-4 text-[#36A69A]" />
            {statusMessage}
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-[#D95C5C]/10 px-4 py-2.5 text-xs font-semibold text-[#D95C5C]">
            {error}
          </div>
        )}

        <div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[#123F46] dark:bg-[#36A69A] px-6 py-2.5 text-xs font-semibold text-white dark:text-[#0D222B] hover:bg-[#142D3A] dark:hover:bg-[#49BDB0] transition-colors cursor-pointer"
          >
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </div>
      </form>

      {/* Appearance & Default Model */}
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
          <h3 className="font-display text-lg font-bold text-[#123F46] dark:text-white">
            Theme Preference
          </h3>
          <p className="text-xs text-[#75858B] dark:text-[#A9C2C9]">
            Select Light Mode for bright clinical rooms or Dark Mode for low-light fundus review.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex items-center justify-center gap-2 rounded-2xl border p-3.5 text-xs font-semibold transition-all cursor-pointer ${
                theme === 'light'
                  ? 'border-[#36A69A] bg-[#DDF3EA] text-[#123F46]'
                  : 'border-border bg-background text-muted-foreground'
              }`}
            >
              <Sun className="h-4 w-4" />
              Light Mode
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex items-center justify-center gap-2 rounded-2xl border p-3.5 text-xs font-semibold transition-all cursor-pointer ${
                theme === 'dark'
                  ? 'border-[#36A69A] bg-[#123F46] text-[#DDF3EA]'
                  : 'border-border bg-background text-muted-foreground'
              }`}
            >
              <Moon className="h-4 w-4" />
              Dark Mode
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
          <h3 className="font-display text-lg font-bold text-[#123F46] dark:text-white">
            Default Screening Backbone
          </h3>
          <p className="text-xs text-[#75858B] dark:text-[#A9C2C9]">
            Choose the model selected automatically when opening New Screening.
          </p>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                ['densenet', 'DenseNet121'],
                ['resnet50', 'ResNet50'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => handleModelChange(id)}
                className={`rounded-2xl border p-3.5 text-xs font-semibold transition-all cursor-pointer ${
                  defaultModel === id
                    ? 'border-[#36A69A] bg-[#DDF3EA] dark:bg-[#36A69A]/20 text-[#123F46] dark:text-[#DDF3EA]'
                    : 'border-border bg-background text-muted-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live ML Service Diagnostics */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-[#123F46] dark:text-white flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#36A69A]" />
            Backend &amp; ML Service Diagnostics
          </h3>
          <button
            type="button"
            onClick={() => refreshMlHealth()}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold hover:border-[#36A69A] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Status
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-2xl bg-[#F5F8F7] dark:bg-[#142D3A] p-4">
            <span className="text-[#75858B] dark:text-[#9BB4BC] block">DenseNet121</span>
            <strong className="mt-1 block text-sm text-[#123F46] dark:text-white">
              {mlHealth.classifierLoaded ? 'Checkpoint Loaded' : 'Demo / Not Loaded'}
            </strong>
          </div>
          <div className="rounded-2xl bg-[#F5F8F7] dark:bg-[#142D3A] p-4">
            <span className="text-[#75858B] dark:text-[#9BB4BC] block">ResNet50</span>
            <strong className="mt-1 block text-sm text-[#123F46] dark:text-white">
              {mlHealth.resnet50Loaded ? 'Checkpoint Loaded' : 'Unavailable'}
            </strong>
          </div>
          <div className="rounded-2xl bg-[#F5F8F7] dark:bg-[#142D3A] p-4">
            <span className="text-[#75858B] dark:text-[#9BB4BC] block">U-Net Segmentation</span>
            <strong className="mt-1 block text-sm text-[#123F46] dark:text-white">
              {mlHealth.segmentationModelLoaded ? 'Model Loaded' : 'Unavailable'}
            </strong>
          </div>
        </div>
      </div>
    </div>
  )
}
