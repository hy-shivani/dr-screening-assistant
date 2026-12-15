'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  Eye,
  ScanEye,
  ShieldCheck,
} from 'lucide-react'

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-28 lg:pt-20 lg:pb-32"
    >
      {/* Subtle clinical grid & ambient glow */}
      <div className="pointer-events-none absolute inset-0 medical-grid-pattern opacity-60" />
      <div className="pointer-events-none absolute -top-24 right-[-10%] h-[480px] w-[480px] rounded-full bg-[#36A69A]/12 blur-3xl dark:bg-[#36A69A]/18" />
      <div className="pointer-events-none absolute -bottom-24 left-[-8%] h-[400px] w-[400px] rounded-full bg-[#DDF3EA]/70 blur-3xl dark:bg-[#123F46]/60" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Editorial Ophthalmology Copy */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-7"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#36A69A]/30 bg-[#DDF3EA]/75 dark:bg-[#123F46]/80 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#123F46] dark:text-[#DDF3EA]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#36A69A] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#36A69A]" />
              </span>
              RETINOVA · AI-POWERED OPHTHALMOLOGY SCREENING
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-[#123F46] dark:text-white sm:text-5xl lg:text-[3.65rem] lg:leading-[1.08]">
              Your Vision Deserves{' '}
              <span className="text-[#36A69A] relative inline-block">
                Early Detection.
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, delay: 0.45 }}
                  className="absolute -bottom-1.5 left-0 right-0 h-[3px] origin-left rounded-full bg-[#36A69A]/45"
                />
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#75858B] dark:text-[#A9C2C9] sm:text-lg">
              Advanced AI-powered diabetic retinopathy screening that helps identify retinal
              abnormalities and supports timely clinical assessment.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/dashboard/screening"
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#123F46] dark:bg-[#36A69A] px-7 py-3.5 text-sm font-semibold text-white dark:text-[#0D222B] shadow-lg shadow-[#123F46]/15 dark:shadow-[#36A69A]/20 hover:bg-[#142D3A] dark:hover:bg-[#46B8AC] transition-all hover:-translate-y-0.5"
              >
                Start Screening
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <a
                href="#technology"
                className="inline-flex items-center gap-2 rounded-full border border-[#123F46]/20 dark:border-[#DDF3EA]/20 bg-card/85 px-7 py-3.5 text-sm font-semibold text-[#123F46] dark:text-[#DDF3EA] hover:border-[#36A69A] hover:bg-[#DDF3EA]/45 dark:hover:bg-[#123F46] transition-all"
              >
                Explore Technology
              </a>
            </div>

            {/* Clean Clinical Trust Row */}
            <div className="grid grid-cols-3 gap-4 border-t border-border pt-7 max-w-lg">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#36A69A]">
                  <ScanEye className="h-4 w-4" strokeWidth={1.85} />
                  5-Stage
                </div>
                <p className="mt-1 text-xs text-[#75858B] dark:text-[#9BB4BC]">
                  Clinical DR Grading
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#36A69A]">
                  <Activity className="h-4 w-4" strokeWidth={1.85} />
                  Grad-CAM
                </div>
                <p className="mt-1 text-xs text-[#75858B] dark:text-[#9BB4BC]">
                  Visual Attribution
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#36A69A]">
                  <ShieldCheck className="h-4 w-4" strokeWidth={1.85} />
                  U-Net Masks
                </div>
                <p className="mt-1 text-xs text-[#75858B] dark:text-[#9BB4BC]">
                  Lesion Localization
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Overlapping Ophthalmology Composition */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 relative"
          >
            <div className="relative mx-auto max-w-[540px] py-6 sm:px-6">
              {/* Animated Retinal Scanning Rings behind primary frame */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute -top-4 -right-2 sm:right-2 h-52 w-52 rounded-full border border-dashed border-[#36A69A]/35"
              />
              <motion.div
                animate={{ scale: [1, 1.04, 1], opacity: [0.35, 0.65, 0.35] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[92%] w-[92%] rounded-[2.5rem] border border-[#36A69A]/20"
              />

              {/* Primary Macro Human Eye Frame */}
              <div className="relative overflow-hidden rounded-[2rem] border border-white/60 dark:border-[#36A69A]/25 bg-card shadow-2xl shadow-[#123F46]/15 dark:shadow-black/50">
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <img
                    src="/images/hero-eye.jpg"
                    alt="High-resolution clinical macro photograph of a human eye"
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />

                  {/* Subtle animated teal scanning line across cornea */}
                  <motion.div
                    aria-hidden="true"
                    animate={{ y: ['-10%', '115%'] }}
                    transition={{
                      duration: 4.5,
                      repeat: Infinity,
                      repeatType: 'reverse',
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-[#36A69A]/22 to-transparent"
                  >
                    <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#36A69A]/85 to-transparent shadow-[0_0_12px_#36A69A]" />
                  </motion.div>

                  {/* Precision Retinal Reticle */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <motion.div
                      animate={{ scale: [0.96, 1.03, 0.96] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                      className="h-36 w-36 rounded-full border border-[#36A69A]/55 shadow-[0_0_24px_rgba(54,166,154,0.3)]"
                    />
                  </div>
                </div>

                {/* Bottom subtle caption strip */}
                <div className="flex items-center justify-between bg-white/95 dark:bg-[#123F46]/95 px-6 py-4 backdrop-blur-md">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DDF3EA] dark:bg-[#36A69A]/20 text-[#123F46] dark:text-[#DDF3EA]">
                      <Eye className="h-4 w-4" strokeWidth={1.85} />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-[#123F46] dark:text-white">
                        See Beyond. Detect Early. Protect Vision.
                      </p>
                      <p className="text-[11px] text-[#75858B] dark:text-[#9BB4BC]">
                        Optical &amp; Fundus Screening Intelligence
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Overlapping Floating Fundus Card (bottom-left) */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.35 }}
                whileHover={{ y: -4 }}
                className="mt-4 sm:mt-0 sm:absolute sm:-bottom-8 sm:-left-6 w-full sm:w-64 rounded-2xl border border-border bg-card/95 dark:bg-[#183746]/95 p-3.5 shadow-xl backdrop-blur-xl teal-glow"
              >
                <div className="flex items-center gap-3.5">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#36A69A]/60 bg-black">
                    <img
                      src="/images/dr-0-normal.jpg"
                      alt="Healthy retinal fundus photograph"
                      className="h-full w-full object-cover"
                    />
                    <motion.span
                      animate={{ rotate: 360 }}
                      transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                      className="absolute inset-0 rounded-full border border-dashed border-[#DDF3EA]/50"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DDF3EA] dark:bg-[#36A69A]/20 px-2 py-0.5 text-[10px] font-semibold text-[#123F46] dark:text-[#DDF3EA]">
                      Fundus Analysis
                    </span>
                    <p className="mt-1 text-xs font-bold text-[#123F46] dark:text-white truncate">
                      Retinal Vessel &amp; Macula
                    </p>
                    <p className="text-[11px] text-[#75858B] dark:text-[#9BB4BC]">
                      DenseNet121 · ResNet50
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Floating Micro Telemetry Badge (top-right) */}
              <motion.div
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.45 }}
                className="hidden sm:flex absolute -top-2 right-0 items-center gap-2.5 rounded-2xl border border-border bg-card/95 dark:bg-[#123F46]/95 px-4 py-2.5 shadow-lg backdrop-blur-md"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#36A69A]/15 text-[#36A69A]">
                  <ScanEye className="h-4 w-4" strokeWidth={1.85} />
                </span>
                <div>
                  <p className="text-[11px] font-bold text-[#123F46] dark:text-white">
                    Retinal AI Pipeline
                  </p>
                  <p className="text-[10px] text-[#36A69A] font-medium">
                    Quality Check + Grad-CAM
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
