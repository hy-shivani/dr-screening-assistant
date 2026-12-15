'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Brain,
  CheckCircle2,
  Eye,
  RefreshCw,
  ScanEye,
  ShieldCheck,
  Trash2,
  UploadCloud,
  UserRound,
} from 'lucide-react'
import { useDashboard } from '@/components/dashboard/dashboard-context'
import { ScreeningReport } from '@/components/dashboard/screening-report'
import {
  createThumbnailDataUrl,
  DEFAULT_MODEL_KEY,
  runRetinalAnalysis,
  saveScreeningRecord,
  type ScreeningModel,
  type ScreeningRecord,
} from '@/lib/api'
import { formatBackendClassLabel, mapPredictionToStage } from '@/lib/dr-data'

const ANALYSIS_STEPS = [
  'Validating fundus image dimensions & quality…',
  'Running deep learning retinal classification…',
  'Generating Grad-CAM attribution & lesion masks…',
  'Finalizing clinical screening report…',
]

export function NewScreeningWorkspace({
  initialModel,
}: {
  initialModel?: ScreeningModel
}) {
  const router = useRouter()
  const { token, mlHealth, refreshData } = useDashboard()
  const inputRef = useRef<HTMLInputElement>(null)

  const [activeModel, setActiveModel] = useState<ScreeningModel>(
    initialModel || 'densenet'
  )
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [dragging, setDragging] = useState(false)

  const [patientId, setPatientId] = useState('')
  const [patientName, setPatientName] = useState('')
  const [patientAge, setPatientAge] = useState('')
  const [patientGender, setPatientGender] = useState('Not Specified')
  const [eyeSide, setEyeSide] = useState('Right Eye (OD)')
  const [clinicalNotes, setClinicalNotes] = useState('')

  const [loading, setLoading] = useState(false)
  const [stepIdx, setStepIdx] = useState(0)
  const [error, setError] = useState('')
  const [fallbackReport, setFallbackReport] = useState<ScreeningRecord | null>(null)

  useEffect(() => {
    if (initialModel) {
      setActiveModel(initialModel)
      return
    }
    try {
      const saved = localStorage.getItem(DEFAULT_MODEL_KEY)
      if (saved === 'resnet50' || saved === 'densenet') {
        setActiveModel(saved)
      }
    } catch {
      // ignore storage errors
    }
  }, [initialModel])

  useEffect(() => {
    if (!file) {
      setPreviewUrl('')
      return
    }
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    if (!loading) {
      setStepIdx(0)
      return
    }
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % ANALYSIS_STEPS.length)
    }, 1700)
    return () => clearInterval(timer)
  }, [loading])

  function handleSelectFile(next?: File) {
    setError('')
    setFallbackReport(null)
    if (!next) return
    if (!next.type.startsWith('image/')) {
      setError('Unsupported file format. Please upload JPG, PNG, WEBP, or BMP.')
      return
    }
    if (next.size > 10 * 1024 * 1024) {
      setError('Image exceeds the 10 MB limit. Please select a smaller retinal image.')
      return
    }
    setFile(next)
  }

  function handleReset() {
    setFile(null)
    setError('')
    setFallbackReport(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  function generatePatientId() {
    const code = Math.floor(1000 + Math.random() * 9000)
    setPatientId(`PT-${new Date().getFullYear()}-${code}`)
  }

  async function handleAnalyze() {
    if (!file) {
      setError('Please upload a retinal fundus image before starting analysis.')
      return
    }
    setLoading(true)
    setError('')
    setFallbackReport(null)

    try {
      const [analysis, originalThumb] = await Promise.all([
        runRetinalAnalysis(file, activeModel, token),
        createThumbnailDataUrl(file, 520),
      ])

      const stage = mapPredictionToStage(
        analysis.predictedClass,
        analysis.predictedLabel
      )
      const classificationName = stage
        ? stage.name
        : formatBackendClassLabel(analysis.predictedLabel || 'Unavailable')

      const payload: Partial<ScreeningRecord> = {
        patientId: patientId.trim() || `PT-${Date.now().toString().slice(-6)}`,
        patientName: patientName.trim() || 'Clinical Screening Patient',
        patientAge: patientAge.trim(),
        patientGender,
        eyeSide,
        clinicalNotes: clinicalNotes.trim(),
        model: analysis.model || (activeModel === 'resnet50' ? 'ResNet50' : 'DenseNet121'),
        mode: analysis.mode || 'demo',
        predictedClass:
          typeof analysis.predictedClass === 'number' ? analysis.predictedClass : null,
        predictedLabel: analysis.predictedLabel || 'Unavailable',
        classificationName,
        confidence: analysis.confidence,
        probabilities: analysis.probabilities || [],
        imageQuality: analysis.imageQuality || null,
        heatmapAvailable: Boolean(analysis.heatmapAvailable),
        heatmapDataUrl: analysis.heatmapDataUrl || '',
        originalImageDataUrl: originalThumb,
        segmentation: analysis.segmentation || null,
        segmentationError: analysis.segmentationError || '',
        disclaimer:
          analysis.disclaimer ||
          'AI-assisted screening supports, but does not replace, professional clinical assessment.',
        fileName: file.name,
      }

      try {
        const saved = await saveScreeningRecord(token, payload)
        await refreshData()
        router.push(`/dashboard/results/${saved.screening.id}`)
      } catch {
        // If persistence fails, still display the full live ML result immediately
        setFallbackReport({
          id: `local-${Date.now()}`,
          createdAt: new Date().toISOString(),
          patientId: payload.patientId!,
          patientName: payload.patientName!,
          patientAge: payload.patientAge,
          patientGender: payload.patientGender,
          eyeSide: payload.eyeSide!,
          clinicalNotes: payload.clinicalNotes,
          model: payload.model!,
          mode: payload.mode!,
          predictedClass: payload.predictedClass ?? null,
          predictedLabel: payload.predictedLabel!,
          classificationName: payload.classificationName!,
          confidence: payload.confidence ?? null,
          probabilities: payload.probabilities!,
          imageQuality: payload.imageQuality ?? null,
          heatmapAvailable: Boolean(payload.heatmapAvailable),
          heatmapDataUrl: payload.heatmapDataUrl || '',
          originalImageDataUrl: payload.originalImageDataUrl || previewUrl,
          segmentation: payload.segmentation ?? null,
          segmentationError: payload.segmentationError,
          disclaimer: payload.disclaimer!,
          fileName: payload.fileName,
        })
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Analysis could not be completed. Verify that backend and ML services are running.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (fallbackReport) {
    return (
      <ScreeningReport
        screening={fallbackReport}
        onNewScreening={() => {
          setFallbackReport(null)
          handleReset()
        }}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#123F46] dark:text-white">
            New Retinal Screening
          </h2>
          <p className="text-sm text-[#75858B] dark:text-[#A9C2C9]">
            Upload a retinal fundus photograph and enter patient details to run AI-assisted DR
            classification.
          </p>
        </div>

        {/* Model Selector Pills */}
        <div className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-xs">
          {(
            [
              {
                id: 'densenet',
                label: 'DenseNet121',
                ready: mlHealth.classifierLoaded,
              },
              {
                id: 'resnet50',
                label: 'ResNet50',
                ready: mlHealth.resnet50Loaded,
              },
            ] as const
          ).map((item) => {
            const active = activeModel === item.id
            return (
              <button
                key={item.id}
                type="button"
                disabled={loading}
                onClick={() => setActiveModel(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#123F46] dark:bg-[#36A69A] text-white dark:text-[#0D222B] shadow-sm'
                    : 'text-[#75858B] dark:text-[#A9C2C9] hover:text-foreground'
                }`}
              >
                <Brain className="h-3.5 w-3.5" />
                {item.label}
                {item.ready && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      active ? 'bg-[#DDF3EA] dark:bg-[#0D222B]' : 'bg-[#36A69A]'
                    }`}
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Two-Column Clinical Screening Interface */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left Column: Drag-and-Drop Fundus Upload & Preview */}
        <div className="lg:col-span-7 rounded-3xl border border-border bg-card p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#36A69A]">
                Step 01 · Retinal Capture
              </span>
              <h3 className="mt-0.5 font-display text-lg font-bold text-[#123F46] dark:text-white">
                Fundus Image Upload
              </h3>
            </div>
            <span className="text-[11px] font-medium text-[#75858B] dark:text-[#9BB4BC]">
              JPG, PNG, WEBP, BMP · Max 10 MB
            </span>
          </div>

          <div
            onDragEnter={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragOver={(e) => e.preventDefault()}
            onDragLeave={(e) => {
              e.preventDefault()
              setDragging(false)
            }}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              handleSelectFile(e.dataTransfer.files?.[0])
            }}
            className={`relative rounded-2xl border-2 border-dashed transition-all ${
              dragging
                ? 'border-[#36A69A] bg-[#DDF3EA]/40 dark:bg-[#36A69A]/15'
                : previewUrl
                  ? 'border-[#36A69A]/45 bg-[#F5F8F7] dark:bg-[#142D3A]'
                  : 'border-border bg-[#F5F8F7]/70 dark:bg-[#142D3A]/60 hover:border-[#36A69A]/60'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              hidden
              accept="image/jpeg,image/png,image/webp,image/bmp"
              onChange={(e) => handleSelectFile(e.target.files?.[0])}
            />

            {previewUrl ? (
              <div className="p-5 space-y-4">
                <div className="relative overflow-hidden rounded-2xl bg-black aspect-[4/3] flex items-center justify-center border border-white/10">
                  <img
                    src={previewUrl}
                    alt="Selected retinal fundus preview"
                    className="max-h-full max-w-full object-contain"
                  />

                  {/* Loading Scanning Overlay */}
                  <AnimatePresence>
                    {loading && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-[#142D3A]/75 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center text-white"
                      >
                        <motion.div
                          animate={{ y: ['-45%', '45%', '-45%'] }}
                          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                          className="absolute inset-x-8 h-[2px] bg-[#36A69A] shadow-[0_0_16px_#36A69A]"
                        />
                        <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#36A69A]/50 bg-[#123F46]/90">
                          <ScanEye className="h-7 w-7 text-[#36A69A] animate-pulse" />
                        </div>
                        <p className="mt-4 font-display text-sm font-bold text-white">
                          Analyzing Retinal Fundus…
                        </p>
                        <p className="mt-1 text-xs text-[#DDF3EA]/80">
                          {ANALYSIS_STEPS[stepIdx]}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#36A69A] shrink-0" />
                      <p className="truncate text-sm font-semibold text-[#123F46] dark:text-white">
                        {file?.name}
                      </p>
                    </div>
                    <p className="text-xs text-[#75858B] dark:text-[#9BB4BC] mt-0.5">
                      {file ? `${(file.size / 1048576).toFixed(2)} MB · Ready for analysis` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => inputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] hover:border-[#36A69A] transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Replace
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#D95C5C]/30 bg-[#D95C5C]/10 px-4 py-2 text-xs font-semibold text-[#D95C5C] hover:bg-[#D95C5C]/20 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#DDF3EA] dark:bg-[#123F46] text-[#123F46] dark:text-[#36A69A] shadow-sm"
                >
                  <UploadCloud className="h-7 w-7" strokeWidth={1.75} />
                </motion.div>
                <h4 className="mt-5 font-display text-lg font-bold text-[#123F46] dark:text-white">
                  Drag &amp; Drop Retinal Fundus Image
                </h4>
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#75858B] dark:text-[#A9C2C9]">
                  Select a high-resolution fundus photograph for five-stage DR screening, Grad-CAM
                  attribution, and U-Net lesion segmentation.
                </p>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#123F46] dark:bg-[#36A69A] px-6 py-2.5 text-xs font-semibold text-white dark:text-[#0D222B] hover:bg-[#142D3A] dark:hover:bg-[#49BDB0] transition-colors cursor-pointer"
                >
                  Browse Files
                </button>
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-[#D95C5C]/40 bg-[#D95C5C]/10 px-4 py-3 text-xs font-medium text-[#D95C5C]"
            >
              {error}
            </div>
          )}
        </div>

        {/* Right Column: Patient Information & Analyze Action */}
        <div className="lg:col-span-5 rounded-3xl border border-border bg-card p-6 shadow-sm space-y-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#36A69A]">
              Step 02 · Clinical Metadata
            </span>
            <h3 className="mt-0.5 font-display text-lg font-bold text-[#123F46] dark:text-white flex items-center gap-2">
              <UserRound className="h-4 w-4 text-[#36A69A]" />
              Patient Information
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA]">
                  Patient ID
                </label>
                <button
                  type="button"
                  onClick={generatePatientId}
                  className="text-[11px] font-semibold text-[#36A69A] hover:underline cursor-pointer"
                >
                  Auto-generate ID
                </button>
              </div>
              <input
                type="text"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                placeholder="e.g., PT-2026-1042"
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-[#75858B]/70 focus:border-[#36A69A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-1.5">
                Patient Name
              </label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Full name or anonymized reference"
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-[#75858B]/70 focus:border-[#36A69A] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-1.5">
                  Age
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value)}
                  placeholder="Years"
                  className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-[#75858B]/70 focus:border-[#36A69A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-1.5">
                  Sex
                </label>
                <select
                  value={patientGender}
                  onChange={(e) => setPatientGender(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground focus:border-[#36A69A] focus:outline-none"
                >
                  <option value="Not Specified">Not Specified</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-1.5">
                Eye Examined
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Right Eye (OD)', 'Left Eye (OS)', 'Bilateral'].map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() => setEyeSide(side)}
                    className={`rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                      eyeSide === side
                        ? 'border-[#36A69A] bg-[#DDF3EA]/75 dark:bg-[#36A69A]/20 text-[#123F46] dark:text-[#DDF3EA]'
                        : 'border-border bg-background text-[#75858B] dark:text-[#A9C2C9]'
                    }`}
                  >
                    {side}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#123F46] dark:text-[#DDF3EA] mb-1.5">
                Clinical Notes (Optional)
              </label>
              <textarea
                rows={3}
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                placeholder="Diabetes duration, visual acuity observations, or screening context..."
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-[#75858B]/70 focus:border-[#36A69A] focus:outline-none resize-none"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#F5F8F7] dark:bg-[#142D3A] p-3.5 text-xs text-[#75858B] dark:text-[#A9C2C9] flex items-center justify-between">
            <span className="inline-flex items-center gap-2">
              <Eye className="h-4 w-4 text-[#36A69A]" />
              Pipeline: {activeModel === 'resnet50' ? 'ResNet50' : 'DenseNet121'} + U-Net
            </span>
            <span className="font-semibold text-[#36A69A]">Grad-CAM On</span>
          </div>

          <button
            type="button"
            disabled={!file || loading}
            onClick={handleAnalyze}
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#123F46] dark:bg-[#36A69A] px-6 py-4 text-sm font-semibold text-white dark:text-[#0D222B] shadow-lg shadow-[#123F46]/15 dark:shadow-[#36A69A]/20 hover:bg-[#142D3A] dark:hover:bg-[#49BDB0] transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Analyzing Retinal Image…
              </>
            ) : (
              <>
                <ScanEye className="h-4 w-4" />
                Analyze Image
              </>
            )}
          </button>

          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-[#75858B] dark:text-[#9BB4BC]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#36A69A] mt-0.5" />
            AI screening results assist clinical evaluation and do not constitute a standalone
            medical diagnosis.
          </p>
        </div>
      </div>
    </div>
  )
}
