'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Activity,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileImage,
  Microscope,
  Printer,
  ScanEye,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { SeverityBadge } from '@/components/dashboard/severity-badge'
import {
  formatBackendClassLabel,
  mapPredictionToStage,
} from '@/lib/dr-data'
import type { ScreeningRecord } from '@/lib/api'

export function ScreeningReport({
  screening,
  onNewScreening,
}: {
  screening: ScreeningRecord
  onNewScreening?: () => void
}) {
  const [imageView, setImageView] = useState<'side-by-side' | 'original' | 'heatmap'>(
    'side-by-side'
  )

  const stage = mapPredictionToStage(
    screening.predictedClass,
    screening.predictedLabel
  )
  const isDemo = screening.mode !== 'model'
  const displayName = stage ? stage.name : screening.classificationName || screening.predictedLabel
  const formattedDate = new Date(screening.createdAt).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  function handleDownloadReport() {
    const confidenceText =
      typeof screening.confidence === 'number'
        ? `${(screening.confidence * 100).toFixed(1)}%`
        : 'Not provided'

    const probsHtml = (screening.probabilities || [])
      .map(
        (p) =>
          `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;">${formatBackendClassLabel(
            p.label
          )}</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;">${(
            p.probability * 100
          ).toFixed(1)}%</td></tr>`
      )
      .join('')

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>RETINOVA Screening Report - ${screening.patientId}</title>
<style>
  body { font-family: Inter, Arial, sans-serif; color: #142D3A; margin: 40px; line-height: 1.5; }
  .header { display: flex; justify-content: space-between; border-bottom: 2px solid #123F46; padding-bottom: 16px; margin-bottom: 24px; }
  .brand { font-size: 22px; font-weight: 800; color: #123F46; letter-spacing: 0.04em; }
  .brand span { color: #36A69A; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
  .card { border: 1px solid #d7e4e1; border-radius: 12px; padding: 16px; background: #f8fbfa; }
  .label { font-size: 11px; text-transform: uppercase; color: #75858B; font-weight: 700; }
  .val { font-size: 16px; font-weight: 700; color: #123F46; margin-top: 4px; }
  img { max-width: 100%; border-radius: 10px; border: 1px solid #d7e4e1; }
  .disclaimer { margin-top: 24px; padding: 14px; border-left: 4px solid #36A69A; background: #DDF3EA; font-size: 12px; color: #123F46; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">RETI<span>NOVA</span></div>
      <div style="font-size:12px;color:#75858B;">See Beyond. Detect Early. Protect Vision.</div>
    </div>
    <div style="text-align:right;font-size:12px;">
      <div><strong>Report ID:</strong> ${screening.id}</div>
      <div><strong>Date:</strong> ${formattedDate}</div>
    </div>
  </div>
  <div class="grid">
    <div class="card">
      <div class="label">Patient Information</div>
      <div class="val">${screening.patientName}</div>
      <div style="font-size:13px;margin-top:6px;">Patient ID: <strong>${screening.patientId}</strong></div>
      <div style="font-size:13px;">Eye Examined: ${screening.eyeSide}</div>
      ${screening.patientAge ? `<div style="font-size:13px;">Age / Sex: ${screening.patientAge} ${screening.patientGender || ''}</div>` : ''}
    </div>
    <div class="card">
      <div class="label">AI Screening Output (${screening.model})</div>
      <div class="val">${displayName}</div>
      <div style="font-size:13px;margin-top:6px;">Severity: <strong>${stage ? stage.severity : 'N/A'}</strong></div>
      <div style="font-size:13px;">Model Confidence: <strong>${confidenceText}</strong></div>
      <div style="font-size:13px;">Inference Mode: ${isDemo ? 'Demo (No Checkpoint)' : 'Live AI Model'}</div>
    </div>
  </div>
  ${
    probsHtml
      ? `<table style="width:100%;border-collapse:collapse;margin-bottom:24px;"><thead><tr><th style="text-align:left;padding:8px 12px;background:#123F46;color:#fff;">Classification</th><th style="text-align:right;padding:8px 12px;background:#123F46;color:#fff;">Probability</th></tr></thead><tbody>${probsHtml}</tbody></table>`
      : ''
  }
  <div class="grid">
    ${
      screening.originalImageDataUrl
        ? `<div class="card"><div class="label" style="margin-bottom:8px;">Uploaded Fundus Image</div><img src="${screening.originalImageDataUrl}" alt="Uploaded retinal fundus" /></div>`
        : ''
    }
    ${
      screening.heatmapDataUrl
        ? `<div class="card"><div class="label" style="margin-bottom:8px;">${
            screening.heatmapAvailable ? 'Grad-CAM Visual Attribution' : 'Image Preview'
          }</div><img src="${screening.heatmapDataUrl}" alt="Grad-CAM overlay" /></div>`
        : ''
    }
  </div>
  <div class="disclaimer">
    <strong>Clinical Disclaimer:</strong> ${
      screening.disclaimer ||
      'AI-assisted screening supports, but does not replace, professional clinical assessment by a qualified ophthalmologist.'
    }
  </div>
</body>
</html>`

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `RETINOVA-Report-${screening.patientId}-${screening.id.slice(0, 6)}.html`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="space-y-6 print-report"
    >
      {/* Top Action & Metadata Header */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DDF3EA] dark:bg-[#123F46] px-3 py-1 text-xs font-bold text-[#123F46] dark:text-[#DDF3EA]">
                <ScanEye className="h-3.5 w-3.5 text-[#36A69A]" />
                {screening.model} Screening Report
              </span>
              <SeverityBadge
                predictedClass={screening.predictedClass}
                predictedLabel={screening.predictedLabel}
                mode={screening.mode}
              />
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#123F46] dark:text-white">
              {displayName}
            </h2>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#75858B] dark:text-[#A9C2C9]">
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="h-3.5 w-3.5 text-[#36A69A]" />
                Patient ID: <strong className="text-foreground">{screening.patientId}</strong>
                {screening.patientName ? ` · ${screening.patientName}` : ''}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5 text-[#36A69A]" />
                {screening.eyeSide}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-[#36A69A]" />
                {formattedDate}
              </span>
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadReport}
              className="inline-flex items-center gap-2 rounded-full bg-[#123F46] dark:bg-[#36A69A] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#0D222B] hover:bg-[#142D3A] dark:hover:bg-[#49BDB0] transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Download Report
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2.5 text-xs font-semibold text-foreground hover:border-[#36A69A] transition-colors cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Print
            </button>

            {onNewScreening ? (
              <button
                type="button"
                onClick={onNewScreening}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2.5 text-xs font-semibold text-foreground hover:border-[#36A69A] transition-colors cursor-pointer"
              >
                <ScanEye className="h-4 w-4" />
                New Screening
              </button>
            ) : (
              <Link
                href="/dashboard/screening"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2.5 text-xs font-semibold text-foreground hover:border-[#36A69A] transition-colors"
              >
                <ScanEye className="h-4 w-4" />
                New Screening
              </Link>
            )}

            <Link
              href="/dashboard/history"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2.5 text-xs font-semibold text-foreground hover:border-[#36A69A] transition-colors"
            >
              <Clock className="h-4 w-4" />
              Screening History
            </Link>
          </div>
        </div>
      </div>

      {/* Demo mode notice when no model checkpoint is loaded */}
      {isDemo && (
        <div className="rounded-2xl border border-[#E9AE52]/50 bg-[#FEF4E1] dark:bg-[#E9AE52]/15 p-4 text-xs text-[#8A560C] dark:text-[#F6CB7F] flex items-start gap-3">
          <Activity className="h-4 w-4 mt-0.5 shrink-0 text-[#E9AE52]" />
          <div>
            <p className="font-bold">Model Checkpoint Not Active (Demo Response)</p>
            <p className="mt-1 opacity-90">
              The uploaded retinal image reached the backend and ML pipeline, and image quality
              heuristics were evaluated, but no trained classification checkpoint was active for this
              architecture. Install a trained model checkpoint in <code>ml-service/model/</code>{' '}
              for live DR inference and Grad-CAM attribution.
            </p>
          </div>
        </div>
      )}

      {/* Classification Summary & Confidence + Probability Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-3xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between space-y-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#36A69A]">
              Predicted DR Classification
            </span>
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <h3 className="font-display text-2xl font-bold text-[#123F46] dark:text-white">
                {displayName}
              </h3>
              {typeof screening.confidence === 'number' && !isDemo && (
                <div className="text-right">
                  <span className="text-[10px] uppercase tracking-wider text-[#75858B] dark:text-[#9BB4BC] block">
                    Confidence
                  </span>
                  <span className="font-display text-2xl font-extrabold text-[#36A69A]">
                    {(screening.confidence * 100).toFixed(1)}%
                  </span>
                </div>
              )}
            </div>

            {stage && (
              <p className="mt-3 text-xs leading-relaxed text-[#75858B] dark:text-[#A9C2C9]">
                {stage.description}
              </p>
            )}
          </div>

          <div className="space-y-3 border-t border-border pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#75858B] dark:text-[#9BB4BC]">Severity Indicator</span>
              <SeverityBadge
                predictedClass={screening.predictedClass}
                predictedLabel={screening.predictedLabel}
                mode={screening.mode}
              />
            </div>

            {screening.imageQuality && (
              <div className="rounded-2xl bg-[#F5F8F7] dark:bg-[#142D3A] p-3.5 text-xs space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-[#123F46] dark:text-[#DDF3EA]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#36A69A]" />
                    Image Quality Check
                  </span>
                  <span className="uppercase text-[10px] text-[#36A69A]">
                    {screening.imageQuality.status || 'Checked'}
                  </span>
                </div>
                {screening.imageQuality.note && (
                  <p className="text-[11px] text-[#75858B] dark:text-[#9BB4BC]">
                    {screening.imageQuality.note}
                  </p>
                )}
                {screening.imageQuality.issues && screening.imageQuality.issues.length > 0 && (
                  <ul className="list-disc pl-4 text-[11px] text-[#E9AE52]">
                    {screening.imageQuality.issues.map((issue) => (
                      <li key={issue}>{issue}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Five-Class Probability Distribution */}
        <div className="lg:col-span-7 rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#36A69A]">
                Class Probability Distribution
              </span>
              <h3 className="mt-1 font-display text-lg font-bold text-[#123F46] dark:text-white">
                Model Output Across Five DR Stages
              </h3>
            </div>
            <span className="text-xs font-medium text-[#75858B] dark:text-[#9BB4BC]">
              {screening.model}
            </span>
          </div>

          {!isDemo && screening.probabilities && screening.probabilities.length > 0 ? (
            <div className="mt-6 space-y-4">
              {screening.probabilities.map((prob, idx) => {
                const pct = Math.max(0, Math.min(100, prob.probability * 100))
                const isTop = idx === screening.predictedClass
                const barColor =
                  idx <= 1 ? '#36A69A' : idx === 2 ? '#E9AE52' : '#D95C5C'
                return (
                  <div key={prob.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`font-medium ${
                          isTop
                            ? 'font-bold text-[#123F46] dark:text-white'
                            : 'text-[#75858B] dark:text-[#A9C2C9]'
                        }`}
                      >
                        {formatBackendClassLabel(prob.label)}
                        {isTop && (
                          <span className="ml-2 rounded-full bg-[#DDF3EA] dark:bg-[#36A69A]/20 px-2 py-0.5 text-[10px] font-bold text-[#123F46] dark:text-[#DDF3EA]">
                            Predicted
                          </span>
                        )}
                      </span>
                      <span className="font-semibold tabular-nums text-[#123F46] dark:text-white">
                        {pct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.65, delay: idx * 0.06 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: barColor }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="mt-8 flex min-h-[180px] items-center justify-center rounded-2xl border border-dashed border-border p-6 text-center text-xs text-[#75858B] dark:text-[#9BB4BC]">
              Per-class probability scores are displayed when a trained classification checkpoint
              generates live inference.
            </div>
          )}
        </div>
      </div>

      {/* Fundus Image & Grad-CAM Comparison */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#36A69A]">
              Visual Explainability
            </span>
            <h3 className="mt-1 font-display text-lg font-bold text-[#123F46] dark:text-white">
              Retinal Fundus &amp; Grad-CAM Attribution
            </h3>
          </div>

          <div className="no-print inline-flex rounded-full border border-border bg-background p-1 text-xs">
            {(
              [
                ['side-by-side', 'Side by Side'],
                ['original', 'Original Fundus'],
                ['heatmap', 'Grad-CAM'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setImageView(key)}
                className={`rounded-full px-3.5 py-1.5 font-semibold transition-colors cursor-pointer ${
                  imageView === key
                    ? 'bg-[#123F46] dark:bg-[#36A69A] text-white dark:text-[#0D222B]'
                    : 'text-[#75858B] dark:text-[#A9C2C9] hover:text-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`grid gap-6 ${
            imageView === 'side-by-side' ? 'md:grid-cols-2' : 'grid-cols-1 max-w-xl mx-auto'
          }`}
        >
          {(imageView === 'side-by-side' || imageView === 'original') && (
            <div className="rounded-2xl border border-border bg-[#F5F8F7] dark:bg-[#142D3A] p-4">
              <p className="mb-3 text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA]">
                Uploaded Retinal Fundus Image
              </p>
              {screening.originalImageDataUrl ? (
                <div className="overflow-hidden rounded-xl bg-black aspect-[4/3] flex items-center justify-center">
                  <img
                    src={screening.originalImageDataUrl}
                    alt="Uploaded retinal fundus photograph"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-border text-xs text-[#75858B]">
                  <FileImage className="mr-2 h-4 w-4" />
                  Original preview not stored
                </div>
              )}
            </div>
          )}

          {(imageView === 'side-by-side' || imageView === 'heatmap') && (
            <div className="rounded-2xl border border-border bg-[#F5F8F7] dark:bg-[#142D3A] p-4">
              <p className="mb-3 text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA]">
                {screening.heatmapAvailable
                  ? 'Grad-CAM Attention Overlay'
                  : 'Service Processed Preview'}
              </p>
              {screening.heatmapDataUrl ? (
                <div className="overflow-hidden rounded-xl bg-black aspect-[4/3] flex items-center justify-center">
                  <img
                    src={screening.heatmapDataUrl}
                    alt={
                      screening.heatmapAvailable
                        ? 'Grad-CAM model attention visualization'
                        : 'Processed fundus preview'
                    }
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-border text-xs text-[#75858B]">
                  <FileImage className="mr-2 h-4 w-4" />
                  No heatmap returned
                </div>
              )}
            </div>
          )}
        </div>

        <p className="text-xs text-[#75858B] dark:text-[#9BB4BC]">
          {screening.heatmapAvailable
            ? 'Highlighted regions indicate spatial areas that contributed most strongly to the neural network prediction. Attribution overlays support visual review and do not independently confirm lesions.'
            : 'Heatmap overlays are generated when a trained classification checkpoint produces live model attribution.'}
        </p>
      </div>

      {/* U-Net Lesion Segmentation Masks */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#36A69A]">
              U-Net Lesion Segmentation
            </span>
            <h3 className="mt-1 font-display text-lg font-bold text-[#123F46] dark:text-white flex items-center gap-2">
              <Microscope className="h-5 w-5 text-[#36A69A]" />
              Retinal Lesion Mask Outputs
            </h3>
          </div>
          <span className="text-xs font-medium text-[#75858B] dark:text-[#9BB4BC]">
            {screening.segmentation ? 'Masks Generated' : 'Segmentation Status'}
          </span>
        </div>

        {screening.segmentation ? (
          <div className="grid gap-5 sm:grid-cols-3">
            {(
              [
                ['Microaneurysms', screening.segmentation.microaneurysms],
                ['Haemorrhages', screening.segmentation.haemorrhages],
                ['Exudates', screening.segmentation.exudates],
              ] as const
            ).map(([label, src]) => (
              <div
                key={label}
                className="rounded-2xl border border-border bg-[#F5F8F7] dark:bg-[#142D3A] p-4"
              >
                <p className="text-xs font-bold text-[#123F46] dark:text-[#DDF3EA] mb-2.5">
                  {label}
                </p>
                {src ? (
                  <img
                    src={src}
                    alt={`${label} segmentation mask`}
                    className="w-full aspect-[4/3] rounded-xl bg-black object-contain"
                  />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-border text-xs text-[#75858B]">
                    No mask returned
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-5 text-xs text-[#75858B] dark:text-[#9BB4BC]">
            {screening.segmentationError || 'No U-Net lesion segmentation masks were returned for this screening.'}
          </div>
        )}
      </div>

      {/* Patient Clinical Notes if provided */}
      {screening.clinicalNotes && (
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#36A69A]">
            Clinician Notes
          </span>
          <p className="mt-2 text-sm text-foreground leading-relaxed">
            {screening.clinicalNotes}
          </p>
        </div>
      )}

      {/* Mandatory Medical Disclaimer */}
      <div className="rounded-2xl border border-[#36A69A]/35 bg-[#DDF3EA]/70 dark:bg-[#123F46]/80 p-5 flex items-start gap-3.5 text-xs text-[#123F46] dark:text-[#DDF3EA]">
        <ShieldCheck className="h-5 w-5 shrink-0 text-[#36A69A] mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Clinical Screening Disclaimer</p>
          <p className="leading-relaxed opacity-90">
            AI-assisted screening supports, but does not replace, professional clinical assessment.
            All retinal findings, classifications, Grad-CAM overlays, and segmentation masks must be
            reviewed and verified by a qualified ophthalmologist or eye-care professional before
            any clinical or diagnostic decisions are made.
          </p>
        </div>
      </div>
    </motion.div>
  )
}
