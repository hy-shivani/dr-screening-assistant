'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  Brain,
  ChartNoAxesCombined,
  Microscope,
  ScanEye,
} from 'lucide-react'

const TECH_PILLARS = [
  {
    icon: ScanEye,
    title: 'AI Retinal Image Analysis',
    description:
      'Automated preprocessing and heuristic quality checks inspect illumination, contrast, and focus prior to neural evaluation.',
  },
  {
    icon: Brain,
    title: 'Deep Learning Architectures',
    description:
      'Supports DenseNet121 and ResNet50 classification networks paired with U-Net retinal lesion segmentation.',
  },
  {
    icon: ChartNoAxesCombined,
    title: 'Five-Class Image Classification',
    description:
      'Estimates probability distributions across No DR, Mild NPDR, Moderate NPDR, Severe NPDR, and Proliferative DR (PDR).',
  },
  {
    icon: Microscope,
    title: 'Explainable Grad-CAM & Lesion Masks',
    description:
      'Generates spatial attribution heatmaps alongside microaneurysm, haemorrhage, and exudate segmentation overlays.',
  },
]

export function TechnologySection() {
  return (
    <section
      id="technology"
      className="relative overflow-hidden py-20 sm:py-28 bg-[#123F46] dark:bg-[#0F2430] text-white"
    >
      {/* Subtle architectural network pattern */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.08]"
      >
        <defs>
          <pattern
            id="retinova-lattice"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="24" cy="24" r="1.5" fill="#DDF3EA" />
            <path
              d="M24 0V48M0 24H48"
              stroke="#36A69A"
              strokeWidth="0.6"
              strokeDasharray="2 4"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#retinova-lattice)" />
      </svg>

      <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-[#36A69A]/20 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-12">
          {/* Left: Technology Pillars */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#36A69A]/40 bg-[#36A69A]/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#DDF3EA]">
              Our Technology
            </span>

            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.6rem] lg:leading-[1.12]">
              Explainable Deep Learning Built for Retinal Screening Assistance
            </h2>

            <p className="text-base leading-relaxed text-[#DDF3EA]/80">
              RETINOVA integrates convolutional image classification, pixel-level lesion
              segmentation, and visual attribution into a unified workflow designed to support
              clinicians without replacing professional ophthalmic diagnosis.
            </p>

            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              {TECH_PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon
                return (
                  <motion.div
                    key={pillar.title}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.45, delay: idx * 0.08 }}
                    className="rounded-2xl border border-white/12 bg-white/[0.05] p-5 backdrop-blur-sm hover:border-[#36A69A]/55 hover:bg-white/[0.08] transition-all"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#36A69A]/20 text-[#36A69A]">
                      <Icon className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <h3 className="mt-3.5 text-sm font-bold text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#DDF3EA]/75">
                      {pillar.description}
                    </p>
                  </motion.div>
                )
              })}
            </div>

            <div className="pt-2">
              <Link
                href="/dashboard/screening"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#36A69A] px-7 py-3.5 text-sm font-semibold text-[#0D222B] shadow-lg shadow-[#36A69A]/25 hover:bg-[#49BDB0] transition-all"
              >
                Launch Screening Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>

          {/* Right: Equipment Photography + Animated Analysis Graphic */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-6 relative"
          >
            <div className="relative rounded-[2rem] border border-white/15 bg-[#142D3A]/85 p-3 shadow-2xl">
              <div className="relative overflow-hidden rounded-[1.5rem]">
                <img
                  src="/images/tech-scanner.jpg"
                  alt="Modern digital retinal OCT and fundus imaging system in an ophthalmology clinic"
                  className="aspect-[4/3] w-full object-cover"
                />

                {/* Animated Retinal Scan Beam */}
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ['-15%', '115%'] }}
                  transition={{
                    duration: 4.8,
                    repeat: Infinity,
                    repeatType: 'reverse',
                    ease: 'easeInOut',
                  }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-[#36A69A]/25 to-transparent"
                >
                  <div className="h-full w-[1.5px] mx-auto bg-gradient-to-b from-transparent via-[#36A69A] to-transparent shadow-[0_0_14px_#36A69A]" />
                </motion.div>
              </div>

              {/* Analysis Telemetry Strip */}
              <div className="mt-3 grid grid-cols-3 gap-3 rounded-2xl bg-[#123F46]/90 p-4 border border-white/10">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#DDF3EA]/65">
                    Backbones
                  </span>
                  <p className="mt-0.5 text-xs font-bold text-white">
                    DenseNet121 &amp; ResNet50
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#DDF3EA]/65">
                    Attribution
                  </span>
                  <p className="mt-0.5 text-xs font-bold text-[#36A69A]">
                    Grad-CAM Overlay
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#DDF3EA]/65">
                    Segmentation
                  </span>
                  <p className="mt-0.5 text-xs font-bold text-white flex items-center gap-1">
                    <Activity className="h-3.5 w-3.5 text-[#36A69A]" />
                    U-Net Lesion Masks
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
