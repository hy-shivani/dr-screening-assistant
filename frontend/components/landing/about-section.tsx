'use client'

import { motion } from 'framer-motion'
import { Brain, ScanEye, ShieldCheck } from 'lucide-react'

const ABOUT_HIGHLIGHTS = [
  {
    icon: Brain,
    title: 'AI-Powered Analysis',
    description:
      'Deep convolutional neural networks evaluate macular and vascular structures in seconds.',
  },
  {
    icon: ShieldCheck,
    title: 'Early Detection Support',
    description:
      'Flags subtle microvascular changes early to assist timely clinical follow-up.',
  },
  {
    icon: ScanEye,
    title: 'Five-Stage Classification',
    description:
      'Categorizes retinal fundus images across the full international diabetic retinopathy spectrum.',
  },
]

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative py-20 sm:py-28 bg-white dark:bg-[#123F46]/45 border-y border-border"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left: Overlapping Ophthalmology Clinic Photography */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 relative"
          >
            <div className="relative pb-10 pr-4 sm:pr-10">
              <div className="overflow-hidden rounded-[2rem] border border-border shadow-xl shadow-[#123F46]/10 dark:shadow-black/40">
                <img
                  src="/images/about-clinic.jpg"
                  alt="Ophthalmologist conducting a retinal eye examination with a slit-lamp microscope"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>

              {/* Overlapping Secondary Retinal Detail Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mt-4 sm:mt-0 sm:absolute sm:bottom-0 sm:right-0 w-full sm:w-64 rounded-2xl border border-border bg-card p-4 shadow-xl"
              >
                <div className="flex items-center gap-3">
                  <img
                    src="/images/dr-1-mild.jpg"
                    alt="Retinal fundus detail highlighting early microaneurysm screening"
                    className="h-14 w-14 rounded-xl object-cover bg-black shrink-0"
                  />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#36A69A]">
                      Clinical Screening
                    </p>
                    <p className="text-sm font-bold text-[#123F46] dark:text-white leading-snug">
                      Accessible Retinal Review
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Right: Editorial Narrative & 3 Highlights */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-[#DDF3EA] dark:bg-[#123F46] px-4 py-1.5 text-xs font-semibold tracking-wider uppercase text-[#123F46] dark:text-[#DDF3EA]">
              About RETINOVA
            </div>

            <h2 className="font-display text-3xl font-bold tracking-tight text-[#123F46] dark:text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
              Technology That Helps Protect Vision.
            </h2>

            <p className="text-base leading-relaxed text-[#75858B] dark:text-[#A9C2C9]">
              Diabetic retinopathy is a leading cause of preventable vision impairment worldwide,
              often progressing silently before noticeable symptoms appear. RETINOVA pairs modern
              retinal fundus imaging with explainable AI-assisted analysis to support early
              detection and structured five-stage DR classification.
            </p>

            <p className="text-sm leading-relaxed text-[#75858B] dark:text-[#9BB4BC]">
              Designed for clinical workflows and accessible screening programs, RETINOVA delivers
              clear visual attribution overlays and lesion segmentation cues to assist healthcare
              professionals during retinal health assessment.
            </p>

            <div className="grid gap-4 pt-2 sm:grid-cols-3">
              {ABOUT_HIGHLIGHTS.map((item, idx) => {
                const Icon = item.icon
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                    className="rounded-2xl border border-border bg-[#F5F8F7] dark:bg-[#142D3A]/85 p-4 hover:border-[#36A69A]/50 transition-colors"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF3EA] dark:bg-[#36A69A]/20 text-[#123F46] dark:text-[#DDF3EA]">
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <h3 className="mt-3 text-sm font-bold text-[#123F46] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#75858B] dark:text-[#9BB4BC]">
                      {item.description}
                    </p>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
