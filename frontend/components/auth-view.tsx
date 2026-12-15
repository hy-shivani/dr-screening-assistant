'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Eye, ShieldCheck } from 'lucide-react'
import { RetinovaLogo } from '@/components/retinova-logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { authRequest, storeSession, type User } from '@/lib/api'

export function AuthView({
  onAuthenticated,
}: {
  onAuthenticated: (user: User, token: string) => void
}) {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    if (mode === 'signup' && form.password !== form.confirm) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    try {
      const response = await authRequest(
        mode === 'signup' ? '/signup' : '/login',
        mode === 'signup'
          ? { name: form.name, email: form.email, password: form.password }
          : { email: form.email, password: form.password }
      )
      storeSession(response.token, response.user)
      onAuthenticated(response.user, response.token)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-background text-foreground">
      {/* Left Ophthalmology Brand Panel */}
      <aside className="relative hidden lg:flex lg:col-span-5 flex-col justify-between overflow-hidden bg-[#123F46] dark:bg-[#0F2430] p-10 xl:p-14 text-white">
        <div className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full border border-[#36A69A]/30" />
        <div className="pointer-events-none absolute -right-12 -bottom-12 h-56 w-56 rounded-full border border-[#DDF3EA]/15" />

        <div className="relative z-10 flex items-center justify-between">
          <RetinovaLogo inverse href="/" showTagline />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 space-y-6 my-auto py-10"
        >
          <div className="overflow-hidden rounded-3xl border border-white/15 bg-black/30 shadow-2xl">
            <img
              src="/images/about-clinic.jpg"
              alt="Ophthalmologist conducting a retinal screening examination"
              className="aspect-[16/10] w-full object-cover opacity-90"
            />
          </div>

          <span className="inline-flex items-center gap-2 rounded-full bg-[#36A69A]/20 px-3.5 py-1 text-xs font-semibold text-[#DDF3EA]">
            <Eye className="h-3.5 w-3.5 text-[#36A69A]" />
            Clinical Retinal Screening Workspace
          </span>

          <h1 className="font-display text-3xl xl:text-4xl font-bold leading-tight">
            See Beyond. Detect Early. Protect Vision.
          </h1>
          <p className="text-sm leading-relaxed text-[#DDF3EA]/80">
            Access AI-assisted diabetic retinopathy grading, Grad-CAM visual attribution, U-Net
            lesion segmentation, and patient screening history in one clinical workspace.
          </p>
        </motion.div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-5 text-xs text-[#DDF3EA]/70">
          <span>DenseNet121 · ResNet50 · U-Net</span>
          <span>5-Stage DR Assessment</span>
        </div>
      </aside>

      {/* Right Auth Form Panel */}
      <section className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#75858B] dark:text-[#A9C2C9] hover:text-[#123F46] dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to RETINOVA Home
          </Link>
          <ThemeToggle />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mx-auto w-full max-w-md py-10"
        >
          <div className="lg:hidden mb-6">
            <RetinovaLogo href="/" showTagline />
          </div>

          <span className="text-xs font-semibold uppercase tracking-widest text-[#36A69A]">
            {mode === 'login' ? 'Clinician & Researcher Sign In' : 'Create Screening Account'}
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-[#123F46] dark:text-white">
            {mode === 'login' ? 'Welcome back' : 'Get started with RETINOVA'}
          </h2>
          <p className="mt-2 text-sm text-[#75858B] dark:text-[#A9C2C9]">
            {mode === 'login'
              ? 'Sign in to access your screening dashboard and patient records.'
              : 'Create an account to save screenings, patient records, and analytics.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={80}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Dr. Aarav Sharma"
                  className="w-full rounded-xl border border-input bg-card px-4 py-3 text-sm text-foreground placeholder:text-[#75858B]/70 focus:border-[#36A69A] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="clinician@retinova.health"
                className="w-full rounded-xl border border-input bg-card px-4 py-3 text-sm text-foreground placeholder:text-[#75858B]/70 focus:border-[#36A69A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-1.5">
                Password
              </label>
              <input
                type="password"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                required
                minLength={mode === 'signup' ? 8 : 1}
                maxLength={128}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={mode === 'signup' ? 'At least 8 characters' : 'Enter your password'}
                className="w-full rounded-xl border border-input bg-card px-4 py-3 text-sm text-foreground placeholder:text-[#75858B]/70 focus:border-[#36A69A] focus:outline-none"
              />
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-1.5">
                  Confirm Password
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={form.confirm}
                  onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                  placeholder="Re-enter your password"
                  className="w-full rounded-xl border border-input bg-card px-4 py-3 text-sm text-foreground placeholder:text-[#75858B]/70 focus:border-[#36A69A] focus:outline-none"
                />
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#D95C5C]/40 bg-[#D95C5C]/10 px-4 py-3 text-xs font-medium text-[#D95C5C]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#123F46] dark:bg-[#36A69A] px-6 py-3.5 text-sm font-semibold text-white dark:text-[#0D222B] hover:bg-[#142D3A] dark:hover:bg-[#49BDB0] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {busy ? 'Authenticating…' : mode === 'login' ? 'Sign In to Dashboard' : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#75858B] dark:text-[#A9C2C9]">
            {mode === 'login' ? 'New to RETINOVA?' : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => {
                setError('')
                setMode(mode === 'login' ? 'signup' : 'login')
              }}
              className="font-semibold text-[#123F46] dark:text-[#36A69A] underline underline-offset-4 cursor-pointer"
            >
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </motion.div>

        <div className="flex items-center justify-center gap-2 text-[11px] text-[#75858B] dark:text-[#9BB4BC]">
          <ShieldCheck className="h-4 w-4 text-[#36A69A]" />
          AI screening supports, and does not replace, qualified clinical eye examination.
        </div>
      </section>
    </div>
  )
}
