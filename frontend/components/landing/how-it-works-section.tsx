'use client'

import { motion } from 'framer-motion'
import { Brain, FileText, UploadCloud } from 'lucide-react'

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: '01 – Upload Retinal Image',
    description:
      'Upload a retinal fundus photograph via drag-and-drop or file selection with automated image quality checks.',
    icon: UploadCloud,
    accent: 'Quality & Format Check',
  },
  {
    step: '02',
    title: '02 – AI-Powered Analysis',
    description:
      'The trained AI model analyzes retinal blood vessels, optic disc, and macular regions with Grad-CAM & lesion segmentation.',
    icon: Brain,
    accent: 'Deep Learning Inference',
  },
  {
    step: '03',
    title: '03 – Screening Results',
    description:
      'View the predicted DR classification, severity indicator, visual attention heatmap, and downloadable clinical report.',
    icon: FileText,
    accent: 'Structured Clinical Output',
  },
]

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-[#DDF3EA] dark:bg-[#123F46] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#123F46] dark:text-[#DDF3EA]">
            Clinical Workflow
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#123F46] dark:text-white sm:text-4xl">
            How RETINOVA Screening Works
          </h2>
          <p className="mt-3 text-base text-[#75858B] dark:text-[#A9C2C9]">
            A clear three-step workflow designed to support rapid, explainable retinal evaluation.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-7 md:grid-cols-3">
          {WORKFLOW_STEPS.map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: idx * 0.12 }}
                whileHover={{ y: -6 }}
                className="group relative flex flex-col justify-between rounded-3xl border border-border bg-card p-8 shadow-sm hover:shadow-xl hover:border-[#36A69A]/45 transition-all duration-300"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <motion.div
                      whileHover={{ scale: 1.08, rotate: 4 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                      className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DDF3EA] dark:bg-[#123F46] text-[#123F46] dark:text-[#36A69A] group-hover:bg-[#36A69A] group-hover:text-white transition-colors"
                    >
                      <Icon className="h-6 w-6" strokeWidth={1.75} />
                    </motion.div>

                    <span className="font-display text-3xl font-extrabold text-[#123F46]/12 dark:text-[#DDF3EA]/15 group-hover:text-[#36A69A]/40 transition-colors">
                      {item.step}
                    </span>
                  </div>

                  <h3 className="mt-7 font-display text-xl font-bold text-[#123F46] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#75858B] dark:text-[#A9C2C9]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-border pt-4">
                  <span className="text-xs font-semibold text-[#36A69A]">
                    {item.accent}
                  </span>
                  <span className="h-2 w-2 rounded-full bg-[#36A69A]/60 group-hover:scale-125 group-hover:bg-[#36A69A] transition-all" />
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
