'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Activity, Eye, ShieldCheck } from 'lucide-react'
import { DR_STAGES } from '@/lib/dr-data'

export function DrClassificationSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const activeStage = DR_STAGES[activeIndex]

  return (
    <section
      id="dr-classification"
      className="py-20 sm:py-28 bg-white dark:bg-[#123F46]/45 border-y border-border"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#DDF3EA] dark:bg-[#123F46] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#123F46] dark:text-[#DDF3EA]">
              Clinical Reference Spectrum
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#123F46] dark:text-white sm:text-4xl">
              Understanding Diabetic Retinopathy
            </h2>
            <p className="mt-3 text-base text-[#75858B] dark:text-[#A9C2C9]">
              Explore how retinal morphology progresses from a healthy fundus to proliferative
              vascular changes across all five clinical classifications.
            </p>
          </div>

          {/* Progression Legend */}
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-[#F5F8F7] dark:bg-[#142D3A] px-4 py-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#123F46] dark:text-[#DDF3EA]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#36A69A]" />
              Normal / Mild
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#9A6310] dark:text-[#F6CB7F]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E9AE52]" />
              Moderate
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#A22D2D] dark:text-[#F6A5A5]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D95C5C]" />
              Severe / PDR
            </span>
          </div>
        </motion.div>

        {/* Interactive Progression Track */}
        <div className="mt-10">
          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#E4ECEA] dark:bg-[#183746]">
            <motion.div
              className="h-full rounded-full"
              animate={{
                width: `${((activeIndex + 1) / DR_STAGES.length) * 100}%`,
                backgroundColor: activeStage.accentColor,
              }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Five Classification Cards */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {DR_STAGES.map((stage, idx) => {
            const isSelected = idx === activeIndex
            return (
              <motion.button
                key={stage.key}
                type="button"
                onClick={() => setActiveIndex(idx)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                whileHover={{ y: -4 }}
                className={`group text-left rounded-3xl border p-4 transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-[#36A69A] bg-[#F5F8F7] dark:bg-[#183746] shadow-lg ring-2 ring-[#36A69A]/25'
                    : 'border-border bg-card hover:border-[#36A69A]/45'
                }`}
              >
                <div>
                  <div className="relative overflow-hidden rounded-2xl bg-black aspect-square">
                    <img
                      src={stage.image}
                      alt={`${stage.name} retinal fundus photograph`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span
                      className={`absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide shadow-sm ${stage.badgeBgLight} ${stage.badgeTextLight} ${stage.badgeBgDark} ${stage.badgeTextDark}`}
                    >
                      {stage.severity}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-base font-bold text-[#123F46] dark:text-white">
                    {stage.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#75858B] dark:text-[#A9C2C9] line-clamp-3">
                    {stage.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                  <span
                    className="h-1.5 w-10 rounded-full"
                    style={{ backgroundColor: stage.accentColor }}
                  />
                  <span className="text-[11px] font-semibold text-[#36A69A]">
                    {isSelected ? 'Viewing' : 'Inspect'}
                  </span>
                </div>
              </motion.button>
            )
          })}
        </div>

        {/* Selected Classification Clinical Spotlight */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStage.key}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="mt-8 rounded-3xl border border-border bg-[#F5F8F7] dark:bg-[#142D3A] p-6 sm:p-8 shadow-sm"
          >
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4 flex justify-center">
                <div className="relative h-56 w-56 sm:h-64 sm:w-64 overflow-hidden rounded-full border-4 border-white dark:border-[#123F46] bg-black shadow-xl">
                  <img
                    src={activeStage.image}
                    alt={`${activeStage.name} clinical retinal fundus view`}
                    className="h-full w-full object-cover"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 rounded-full border-2 opacity-60"
                    style={{ borderColor: activeStage.accentColor }}
                  />
                </div>
              </div>

              <div className="lg:col-span-8 space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-full px-3.5 py-1 text-xs font-bold ${activeStage.badgeBgLight} ${activeStage.badgeTextLight} ${activeStage.badgeBgDark} ${activeStage.badgeTextDark}`}
                  >
                    Severity: {activeStage.severity}
                  </span>
                  <span className="text-xs font-medium text-[#75858B] dark:text-[#9BB4BC]">
                    {activeStage.shortLabel}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold text-[#123F46] dark:text-white sm:text-3xl">
                  {activeStage.name}
                </h3>

                <p className="text-sm sm:text-base leading-relaxed text-[#75858B] dark:text-[#A9C2C9]">
                  {activeStage.description}
                </p>

                <div className="grid gap-4 sm:grid-cols-2 pt-1">
                  <div className="rounded-2xl border border-border bg-card p-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#36A69A]">
                      <Eye className="h-4 w-4" strokeWidth={1.85} />
                      Retinal Characteristics
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-[#75858B] dark:text-[#A9C2C9]">
                      {activeStage.clinicalMarkers.map((marker) => (
                        <li key={marker} className="flex items-center gap-2">
                          <span
                            className="h-1.5 w-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: activeStage.accentColor }}
                          />
                          {marker}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-border bg-card p-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#36A69A]">
                      <ShieldCheck className="h-4 w-4" strokeWidth={1.85} />
                      Clinical Assessment Context
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#75858B] dark:text-[#A9C2C9]">
                      {activeStage.followUpGuidance}
                    </p>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#123F46] dark:text-[#DDF3EA]">
                      <Activity className="h-3.5 w-3.5 text-[#36A69A]" />
                      Supports ophthalmologist review
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
