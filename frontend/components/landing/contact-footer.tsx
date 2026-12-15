'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  Mail,
  MapPin,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react'
import { RetinovaLogo } from '@/components/retinova-logo'

export function ContactAndFooter() {
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', organization: '', message: '' })

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    setForm({ name: '', email: '', organization: '', message: '' })
  }

  return (
    <>
      <section id="contact" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 items-start">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-5 space-y-6"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-[#DDF3EA] dark:bg-[#123F46] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#123F46] dark:text-[#DDF3EA]">
                Clinical Support &amp; Inquiries
              </span>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#123F46] dark:text-white sm:text-4xl">
                Partner With RETINOVA Screening
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#75858B] dark:text-[#A9C2C9]">
                Have questions about deploying retinal screening workflows, model evaluation, or
                clinic integration? Reach out to our team.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5 rounded-2xl border border-border bg-card p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DDF3EA] dark:bg-[#123F46] text-[#123F46] dark:text-[#36A69A]">
                    <Stethoscope className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#123F46] dark:text-white">
                      Ophthalmology &amp; Screening Programs
                    </p>
                    <p className="text-xs text-[#75858B] dark:text-[#9BB4BC] mt-0.5">
                      Supports structured fundus review and clinical triage workflows.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl border border-border bg-card p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DDF3EA] dark:bg-[#123F46] text-[#123F46] dark:text-[#36A69A]">
                    <Mail className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#123F46] dark:text-white">
                      clinical-support@retinova.health
                    </p>
                    <p className="text-xs text-[#75858B] dark:text-[#9BB4BC] mt-0.5">
                      Dedicated clinical engineering and academic collaboration desk.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl border border-border bg-card p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DDF3EA] dark:bg-[#123F46] text-[#123F46] dark:text-[#36A69A]">
                    <MapPin className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#123F46] dark:text-white">
                      Retinal Imaging AI Suite
                    </p>
                    <p className="text-xs text-[#75858B] dark:text-[#9BB4BC] mt-0.5">
                      On-premise &amp; Docker-ready clinical screening deployment.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-7 rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm"
            >
              {submitted ? (
                <div className="py-10 text-center space-y-4">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DDF3EA] dark:bg-[#36A69A]/20 text-[#123F46] dark:text-[#DDF3EA]">
                    <CheckCircle2 className="h-7 w-7 text-[#36A69A]" />
                  </span>
                  <h3 className="font-display text-xl font-bold text-[#123F46] dark:text-white">
                    Inquiry Recorded
                  </h3>
                  <p className="mx-auto max-w-md text-sm text-[#75858B] dark:text-[#A9C2C9]">
                    Thank you for contacting RETINOVA. You can launch the screening workspace
                    directly at any time to evaluate fundus images.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="rounded-full border border-border px-5 py-2 text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] hover:border-[#36A69A] cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Dr. Elena Vance"
                        className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground placeholder:text-[#75858B]/70 focus:border-[#36A69A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-2">
                        Work Email
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="name@clinic.org"
                        className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground placeholder:text-[#75858B]/70 focus:border-[#36A69A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-2">
                      Clinic or Institution
                    </label>
                    <input
                      type="text"
                      value={form.organization}
                      onChange={(e) => setForm({ ...form, organization: e.target.value })}
                      placeholder="Ophthalmology Department / Screening Center"
                      className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground placeholder:text-[#75858B]/70 focus:border-[#36A69A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-2">
                      Message
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us about your retinal screening workflow or inquiry..."
                      className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground placeholder:text-[#75858B]/70 focus:border-[#36A69A] focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex w-full sm:w-auto items-center justify-center rounded-full bg-[#123F46] dark:bg-[#36A69A] px-8 py-3.5 text-sm font-semibold text-white dark:text-[#0D222B] hover:bg-[#142D3A] dark:hover:bg-[#49BDB0] transition-colors cursor-pointer"
                  >
                    Submit Inquiry
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-white dark:bg-[#0F2430] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2 max-w-md">
              <RetinovaLogo href="#home" />
              <p className="text-xs font-semibold text-[#36A69A] pt-1">
                See Beyond. Detect Early. Protect Vision.
              </p>
              <p className="text-xs leading-relaxed text-[#75858B] dark:text-[#9BB4BC]">
                An intelligent AI-powered diabetic retinopathy screening assistant designed to
                support early detection and retinal health assessment.
              </p>
            </div>

            <div className="flex flex-wrap gap-6 text-xs font-medium text-[#75858B] dark:text-[#A9C2C9]">
              <a href="#home" className="hover:text-[#123F46] dark:hover:text-white">
                Home
              </a>
              <a href="#about" className="hover:text-[#123F46] dark:hover:text-white">
                About
              </a>
              <a href="#how-it-works" className="hover:text-[#123F46] dark:hover:text-white">
                How It Works
              </a>
              <a href="#dr-classification" className="hover:text-[#123F46] dark:hover:text-white">
                DR Classification
              </a>
              <Link href="/dashboard" className="hover:text-[#123F46] dark:hover:text-white">
                Dashboard
              </Link>
              <Link href="/login" className="hover:text-[#123F46] dark:hover:text-white">
                Sign In
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between text-[11px] text-[#75858B] dark:text-[#9BB4BC]">
            <p className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#36A69A] shrink-0" />
              AI screening supports, and does not replace, professional clinical diagnosis by a
              qualified ophthalmologist.
            </p>
            <p>© {new Date().getFullYear()} RETINOVA. Retinal AI Screening Platform.</p>
          </div>
        </div>
      </footer>
    </>
  )
}
