export const TOKEN_KEY = 'drsa_auth_token'
export const USER_KEY = 'drsa_user'
export const DEFAULT_MODEL_KEY = 'retinova_default_model'

export type ScreeningModel = 'densenet' | 'resnet50'

export interface User {
  id?: string
  name: string
  email: string
  clinic?: string
  role?: string
}

export interface SegmentationMasks {
  microaneurysms?: string
  haemorrhages?: string
  exudates?: string
}

export interface ClassProbability {
  label: string
  probability: number
}

export interface ImageQualityInfo {
  status?: string
  issues?: string[]
  note?: string
  width?: number
  height?: number
  brightness?: number
  contrast?: number
  sharpness?: number
}

export interface MlHealthStatus {
  online: boolean
  device?: string
  classifierLoaded?: boolean
  checkpointFound?: boolean
  resnet50Loaded?: boolean
  resnet50CheckpointFound?: boolean
  segmentationModelLoaded?: boolean
}

export interface ScreeningRecord {
  id: string
  userId?: string
  createdAt: string
  patientId: string
  patientName: string
  patientAge?: string
  patientGender?: string
  eyeSide: string
  clinicalNotes?: string
  model: string
  mode: string
  predictedClass: number | null
  predictedLabel: string
  classificationName: string
  confidence: number | null
  probabilities: ClassProbability[]
  imageQuality: ImageQualityInfo | null
  heatmapAvailable: boolean
  heatmapDataUrl: string
  originalImageDataUrl: string
  segmentation: SegmentationMasks | null
  segmentationError?: string
  disclaimer: string
  fileName?: string
}

export interface ScreeningStats {
  totalScreenings: number
  normalResults: number
  drDetected: number
  demoScreenings: number
}

export interface DistributionBucket {
  index: number
  key: string
  name: string
  count: number
}

export interface TrendBucket {
  date: string
  label: string
  total: number
  normal: number
  drDetected: number
}

export interface PatientSummary {
  patientId: string
  patientName: string
  patientAge: string
  patientGender: string
  totalScreenings: number
  lastScreenedAt: string
  latestClassification: string
  latestClass: number | null
  latestMode: string
  latestScreeningId: string
}

export interface ScreeningsPayload {
  screenings: ScreeningRecord[]
  stats: ScreeningStats
  classificationDistribution: DistributionBucket[]
  screeningTrends: TrendBucket[]
  patients: PatientSummary[]
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null
  return sessionStorage.getItem(TOKEN_KEY)
}

export function storeSession(token: string, user: User) {
  sessionStorage.setItem(TOKEN_KEY, token)
  sessionStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearSession() {
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(USER_KEY)
}

export async function authRequest(path: string, body?: object, token?: string) {
  const response = await fetch(`/api/auth${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`)
  }
  return data
}

export async function updateProfile(
  token: string,
  payload: { name: string; clinic?: string; role?: string }
): Promise<{ user: User }> {
  const response = await fetch('/api/auth/profile', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'Could not update profile.')
  }
  return data
}

export async function fetchMlHealth(): Promise<MlHealthStatus> {
  try {
    const response = await fetch('/api/ml-health', { cache: 'no-store' })
    if (!response.ok) return { online: false }
    return await response.json()
  } catch {
    return { online: false }
  }
}

export async function fetchScreenings(token: string): Promise<ScreeningsPayload> {
  const response = await fetch('/api/screenings', {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'Could not fetch screenings.')
  }
  return data
}

export async function fetchScreeningById(
  token: string,
  id: string
): Promise<{ screening: ScreeningRecord }> {
  const response = await fetch(`/api/screenings/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'Screening record not found.')
  }
  return data
}

export async function saveScreeningRecord(
  token: string,
  payload: Partial<ScreeningRecord>
): Promise<{ screening: ScreeningRecord }> {
  const response = await fetch('/api/screenings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || 'Could not save screening record.')
  }
  return data
}

export async function deleteScreeningRecord(token: string, id: string): Promise<void> {
  const response = await fetch(`/api/screenings/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.message || 'Could not delete screening record.')
  }
}

export async function createThumbnailDataUrl(file: File, maxDim = 480): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '')
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      }
      img.onerror = () => resolve('')
      img.src = typeof reader.result === 'string' ? reader.result : ''
    }
    reader.onerror = () => resolve('')
    reader.readAsDataURL(file)
  })
}

export interface RawAnalysisResult {
  mode?: string
  model?: string
  predictedClass?: number | null
  predictedLabel?: string
  probabilities?: ClassProbability[]
  imageQuality?: ImageQualityInfo
  heatmapAvailable?: boolean
  heatmapDataUrl?: string
  disclaimer?: string
  segmentation?: SegmentationMasks
  segmentationError?: string
  confidence: number | null
}

export async function runRetinalAnalysis(
  file: File,
  activeModel: ScreeningModel,
  token?: string | null
): Promise<RawAnalysisResult> {
  const screeningBody = new FormData()
  screeningBody.append('image', file)

  // Preserve original DenseNet (/api/screen) and ResNet50 (/ml/predict-resnet50 with backend proxy fallback)
  let screeningResponse = await fetch(
    activeModel === 'resnet50' ? '/ml/predict-resnet50' : '/api/screen',
    {
      method: 'POST',
      body: screeningBody,
      headers: {
        ...(activeModel !== 'resnet50' && token
          ? { Authorization: `Bearer ${token}` }
          : {}),
      },
      signal: AbortSignal.timeout(130000),
    }
  )

  if (!screeningResponse.ok && activeModel === 'resnet50' && screeningResponse.status >= 500) {
    const retryBody = new FormData()
    retryBody.append('image', file)
    screeningResponse = await fetch('/api/screen/resnet50', {
      method: 'POST',
      body: retryBody,
      signal: AbortSignal.timeout(130000),
    })
  }

  const screeningData = await screeningResponse.json().catch(() => ({}))
  if (!screeningResponse.ok) {
    throw new Error(
      screeningData.error ||
        screeningData.detail ||
        screeningData.message ||
        'The retinal image could not be analyzed. Verify that the screening service is running.'
    )
  }

  let segmentation: SegmentationMasks | undefined
  let segmentationError: string | undefined

  try {
    const segBody = new FormData()
    segBody.append('image', file)
    let segResponse = await fetch('/ml/segment', {
      method: 'POST',
      body: segBody,
      signal: AbortSignal.timeout(130000),
    })
    if (!segResponse.ok && segResponse.status >= 500) {
      const retrySeg = new FormData()
      retrySeg.append('image', file)
      segResponse = await fetch('/api/segment', {
        method: 'POST',
        body: retrySeg,
        signal: AbortSignal.timeout(130000),
      })
    }

    const segData = await segResponse.json().catch(() => ({}))
    if (!segResponse.ok) {
      throw new Error(
        segData.detail ||
          segData.error ||
          `U-Net segmentation unavailable (${segResponse.status}).`
      )
    }
    segmentation = segData.segmentation
  } catch (err) {
    segmentationError =
      err instanceof Error ? err.message : 'U-Net segmentation could not be completed.'
  }

  const probs: ClassProbability[] = Array.isArray(screeningData.probabilities)
    ? screeningData.probabilities
    : []
  let confidence: number | null = null
  if (screeningData.mode === 'model' && probs.length > 0) {
    const maxProb = Math.max(...probs.map((p) => Number(p.probability) || 0))
    confidence = Number.isFinite(maxProb) ? maxProb : null
  }

  return {
    ...screeningData,
    segmentation,
    segmentationError,
    confidence,
  }
}
