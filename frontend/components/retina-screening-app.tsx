'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowUpRight, Check, CircleHelp, Eye, FileImage, LogOut, ScanLine, ShieldCheck, UploadCloud, X } from 'lucide-react'

type User = { name: string; email?: string }
type Segmentation = {
  microaneurysms?: string
  haemorrhages?: string
  exudates?: string
}
type Result = {
  mode?: string
  predictedLabel?: string
  probabilities?: { label: string; probability: number }[]
  imageQuality?: { status?: string; issues?: string[]; note?: string }
  heatmapAvailable?: boolean
  heatmapDataUrl?: string
  disclaimer?: string
  segmentation?: Segmentation
  segmentationError?: string
}
const API_URL = '' // Requests use the same origin; Next.js proxies /api/* to the backend.
const TOKEN_KEY = 'drsa_auth_token'

async function authRequest(path: string, body?: object, token?: string) {
  const response = await fetch(`${API_URL}/api/auth${path}`, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`)
  return data
}

type ScreeningModel = 'densenet' | 'resnet50'

export default function RetinaScreeningApp({
  screeningModel
}: {
  screeningModel?: ScreeningModel
}) {
  const [selectedModel, setSelectedModel] = useState<ScreeningModel | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [sessionLoading, setSessionLoading] = useState(true)
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [authBusy, setAuthBusy] = useState(false)
  const [authError, setAuthError] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const token = sessionStorage.getItem(TOKEN_KEY)
    if (!token) { setSessionLoading(false); return }
    authRequest('/me', undefined, token).then(data => setUser(data.user)).catch(() => { sessionStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem('drsa_user') }).finally(() => setSessionLoading(false))
  }, [])
  useEffect(() => {
    if (!file) { setPreview(''); return }
    const url = URL.createObjectURL(file); setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  function choose(next?: File) {
    setError(''); setResult(null)
    if (!next) return
    if (!next.type.startsWith('image/')) { setError('Choose an image file to continue.'); return }
    if (next.size > 10 * 1024 * 1024) { setError('This image is larger than 10 MB. Choose a smaller file.'); return }
    setFile(next)
  }
  async function analyze() {
    if (!file) { setError('Choose a retinal image before starting the review.'); return }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      // Existing endpoint: DenseNet classification, image-quality checks and Grad-CAM.
      const screeningBody = new FormData()
      screeningBody.append('image', file)


      const screeningResponse = await fetch(
        activeModel === 'resnet50'
          ? '/ml/predict-resnet50'
          : '/api/screen',
        {
          method: 'POST',
          body: screeningBody,
          headers: {
            ...(activeModel !== 'resnet50' &&
              sessionStorage.getItem(TOKEN_KEY)
              ? { Authorization: `Bearer ${sessionStorage.getItem(TOKEN_KEY)}` }
              : {})
          },
          signal: AbortSignal.timeout(130000)
        }
      )


      const screeningData = await screeningResponse.json().catch(() => ({}))
      if (!screeningResponse.ok) {
        throw new Error(
          screeningData.error ||
          screeningData.message ||
          'The image could not be analyzed. Check that the screening service is available.'
        )
      }

      // Next.js proxies /ml/segment to FastAPI /segment.
      // A U-Net failure does not discard the existing screening results.
      let segmentation: Segmentation | undefined
      let segmentationError: string | undefined

      try {
        const segmentationBody = new FormData()
        segmentationBody.append('image', file)

        const segmentationResponse = await fetch('/ml/segment', {
          method: 'POST',
          body: segmentationBody,
          signal: AbortSignal.timeout(130000)
        })

        const segmentationData = await segmentationResponse.json().catch(() => ({}))
        if (!segmentationResponse.ok) {
          throw new Error(
            segmentationData.detail ||
            segmentationData.error ||
            `U-Net request failed (${segmentationResponse.status}).`
          )
        }
        segmentation = segmentationData.segmentation
      } catch (cause) {
        segmentationError = cause instanceof Error
          ? cause.message
          : 'U-Net segmentation could not be completed.'
      }

      setResult({ ...screeningData, segmentation, segmentationError })
    } catch (cause) {
      setError(cause instanceof Error
        ? cause.message
        : 'The image could not be analyzed. Check that the screening service is available.')
    } finally {
      setLoading(false)
    }
  }

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setAuthError('')
    if (mode === 'signup' && form.password !== form.confirm) { setAuthError('Those passwords do not match.'); return }
    setAuthBusy(true)
    try {
      const response = await authRequest(mode === 'signup' ? '/signup' : '/login', mode === 'signup' ? { name: form.name, email: form.email, password: form.password } : { email: form.email, password: form.password })
      sessionStorage.setItem(TOKEN_KEY, response.token); sessionStorage.setItem('drsa_user', JSON.stringify(response.user)); setUser(response.user)
    } catch (cause) { setAuthError(cause instanceof Error ? cause.message : 'Something went wrong. Please try again.') }
    finally { setAuthBusy(false) }
  }
  function signOut() { sessionStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem('drsa_user'); setUser(null); setMode('login') }
  function reset() { setFile(null); setResult(null); setError(''); if (inputRef.current) inputRef.current.value = '' }

  if (sessionLoading) return <main className="session-screen"><span className="session-mark"><Eye size={18} /></span><p>Preparing your workspace</p></main>
  if (!user) return <main className="auth-page"><aside className="auth-story"><a className="brand brand-inverse" href="#"><span className="brand-mark"><Eye size={19} /></span><span>retina<span className="brand-light">study</span></span></a><div className="story-copy"><span className="micro-label"><span className="status-dot" /> RESEARCH WORKSPACE · 01</span><h1>Look closer.<br /><em>Understand more.</em></h1><p>A considered workspace for exploring retinal images, screening signals, and model explanations.</p></div><div className="story-foot"><span>IMAGE REVIEW</span><span>01 — 03</span></div><div className="story-orbit" aria-hidden="true" /></aside><section className="auth-side"><div className="auth-card"><div className="auth-kicker">{mode === 'login' ? 'YOUR RESEARCH DESK' : 'GET STARTED'}</div><h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p className="auth-lead">{mode === 'login' ? 'Sign in to continue to your screening workspace.' : 'Set up an account to access your screening workspace.'}</p><form className="auth-form" onSubmit={submitAuth}>{mode === 'signup' && <label>Full name<input autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" maxLength={80} required /></label>}<label>Email address<input type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" required /></label><label>Password<input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={mode === 'signup' ? 8 : 1} maxLength={128} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder={mode === 'signup' ? 'At least 8 characters' : 'Enter your password'} required /></label>{mode === 'signup' && <label>Confirm password<input type="password" autoComplete="new-password" minLength={8} value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} placeholder="Re-enter your password" required /></label>}{authError && <div className="error" role="alert">{authError}</div>}<button className="button-dark auth-submit" disabled={authBusy}>{authBusy ? 'One moment…' : mode === 'signup' ? 'Create account' : 'Sign in'}<ArrowUpRight size={15} /></button></form><p className="auth-switch">{mode === 'signup' ? 'Already have an account?' : 'New to the workspace?'} <button type="button" onClick={() => { setAuthError(''); setMode(mode === 'signup' ? 'login' : 'signup') }}>{mode === 'signup' ? 'Sign in' : 'Create an account'}</button></p><p className="auth-note"><ShieldCheck size={14} /> For research and education. Not for clinical decisions.</p></div></section></main>
  if (!screeningModel && !selectedModel) {
    return (
      <main className="auth-page">
        <section className="auth-side">
          <div className="auth-card">
            <div className="auth-kicker">RETINAL IMAGE SCREENING</div>
            <h2>Choose your screening model</h2>
            <p className="auth-lead">
              Select a model to begin reviewing retinal images.
            </p>

            <button
              className="button-dark auth-submit"
              onClick={() => setSelectedModel('densenet')}
            >
              DenseNet121 Screening <ArrowUpRight size={15} />
            </button>

            <button
              className="button-dark auth-submit"
              onClick={() => window.location.assign('/resnet50')}
            >
              ResNet50 Screening <ArrowUpRight size={15} />
            </button>

            <p className="auth-note">
              <ShieldCheck size={14} />
              Research and education only. Not for clinical decisions.
            </p>
            <button className="text-button" onClick={signOut}>
              Sign out
            </button>
          </div>
        </section>
      </main>
    )
  }

  const activeModel = screeningModel || selectedModel
  const demo = result?.mode !== 'model'
  return <div className="app-shell"><header className="topbar"><a className="brand" href="#"><span className="brand-mark"><Eye size={18} /></span><span>retina<span className="brand-light">study</span></span></a><nav className="topnav" aria-label="Main navigation"><a className="nav-active" href="#review">Image review</a><a href="#method">Method</a></nav><div className="account"><span className="online-label"><span className="status-dot" /> RESEARCH MODE</span><span className="account-name">{user.name}</span><button className="icon-button" onClick={signOut} aria-label="Log out"><LogOut size={16} /></button></div></header>
    <main className="workspace"><section className="intro"><div><div className="micro-label">RETINAL IMAGE REVIEW <span className="slash">/</span> WORKSPACE 01</div><h1>
      {activeModel === 'resnet50' ? 'ResNet50' : 'DenseNet121'}
      <br />
      <em>image screening.</em>
    </h1><p>Review an image and explore screening output in context. Results are experimental and require professional interpretation.</p></div><div className="intro-index"><span>SESSION</span><b>01<span> / 01</span></b><span>EDUCATIONAL USE</span></div></section>
      <section className="review-panel" id="review"><div className="panel-heading"><div><div className="step-label">01 <span>IMAGE INPUT</span></div><h2>Start with an image</h2></div><span className="format-note">JPG, PNG, WEBP <i /> UP TO 10 MB</span></div>
        <div className={`dropzone ${dragging ? 'is-dragging' : ''} ${preview ? 'has-file' : ''}`} onDragEnter={e => { e.preventDefault(); setDragging(true) }} onDragOver={e => e.preventDefault()} onDragLeave={e => { e.preventDefault(); setDragging(false) }} onDrop={e => { e.preventDefault(); setDragging(false); choose(e.dataTransfer.files?.[0]) }}>
          {preview ? <div className="file-preview"><div className="image-frame"><img src={preview} alt="Preview of selected retinal image" /></div><div className="file-meta"><span className="micro-label">READY FOR REVIEW</span><strong>{file?.name}</strong><span>{file ? `${(file.size / 1048576).toFixed(2)} MB · Image file` : ''}</span><div className="file-actions"><button className="text-button" onClick={() => inputRef.current?.click()}>Replace image</button><button className="remove-button" onClick={reset} aria-label="Remove selected image"><X size={15} /></button></div></div><span className="ready-badge"><Check size={13} /> READY</span></div> : <div className="drop-content"><span className="upload-glyph"><UploadCloud size={21} /></span><div><h3>Drop a fundus image here</h3><p>Choose an image from your device to begin.</p></div><button className="button-light" onClick={() => inputRef.current?.click()}>Browse files <ArrowUpRight size={14} /></button><span className="privacy-note">Only use images you have permission to process.</span></div>}
          <input ref={inputRef} hidden type="file" accept="image/jpeg,image/png,image/webp,image/bmp" onChange={e => choose(e.target.files?.[0])} /></div>
        {error && <div className="error" role="alert">{error}</div>}<div className="panel-actions"><div className="action-note"><CircleHelp size={15} /> This screening is not a medical diagnosis.</div><div className="button-row"><button className="text-button reset-button" onClick={reset} disabled={loading || (!file && !result)}>Reset</button><button className="button-dark analyze-button" onClick={analyze} disabled={!file || loading}>{loading ? <><span className="spinner" /> Reviewing image…</> : <>Run screening <ArrowUpRight size={15} /></>}</button></div></div>
        {result && <section className="results" aria-live="polite"><div className="result-heading"><div><div className="step-label">02 <span>SCREENING OUTPUT</span></div><h2>Review the findings</h2></div><span className={`result-mode ${demo ? 'mode-demo' : 'mode-live'}`}><i />{demo ? 'DEMO RESPONSE' : 'MODEL INFERENCE'}</span></div>{demo && <div className="notice"><CircleHelp size={17} /><p><strong>No trained model is installed.</strong> The upload reached the service, but this response does not include a real DR prediction or Grad-CAM explanation. A compatible trained checkpoint is required for inference.</p></div>}<div className="result-grid"><article className="finding-card"><span className="micro-label">PREDICTED GRADE</span><h3>{result.predictedLabel || 'Unavailable'}</h3><p>{demo ? 'Awaiting a trained classifier' : 'Model output — not a diagnosis'}</p>{!demo && result.probabilities?.length ? <div className="probabilities">{result.probabilities.map(item => <div className="probability" key={item.label}><div><span>{item.label}</span><b>{(item.probability * 100).toFixed(1)}%</b></div><div className="track"><i style={{ width: `${item.probability * 100}%` }} /></div></div>)}</div> : null}</article><article className="finding-card quality-card"><span className="micro-label">IMAGE QUALITY</span><div className="quality-mark"><ScanLine size={17} /></div><h3>{result.imageQuality?.status === 'acceptable' ? 'No heuristic flags' : 'Review recommended'}</h3>{result.imageQuality?.issues?.length ? <ul>{result.imageQuality.issues.map((item, index) => <li key={index}>{item}</li>)}</ul> : <p>No issues detected by basic heuristic checks.</p>}{result.imageQuality?.note && <small>{result.imageQuality.note}</small>}</article></div><article className="heatmap-card"><div className="heatmap-heading"><div><span className="micro-label">VISUAL EXPLANATION</span><h3>{result.heatmapAvailable ? 'Grad-CAM overlay' : 'Image preview'}</h3></div><span>{result.heatmapAvailable ? 'ATTRIBUTION VISUALIZATION' : 'NO HEATMAP GENERATED'}</span></div>{result.heatmapDataUrl ? <img src={result.heatmapDataUrl} alt={result.heatmapAvailable ? 'Grad-CAM visualization of model attribution' : 'Original image preview; not a heatmap'} /> : <div className="no-heatmap"><FileImage size={20} /><span>No visualization was returned for this image.</span></div>}<p>{result.heatmapAvailable ? 'Highlighted regions indicate areas influencing the model output; they do not prove a lesion.' : 'This preview verifies image handling only; it is not a model explanation.'}</p></article>
          <article className="heatmap-card segmentation-card">
            <div className="heatmap-heading">
              <div>
                <span className="micro-label">U-NET LESION SEGMENTATION</span>
                <h3>Lesion mask outputs</h3>
              </div>
              <span>{result.segmentation ? 'MASKS GENERATED' : 'SEGMENTATION STATUS'}</span>
            </div>
            {result.segmentationError ? (
              <div className="no-heatmap">
                <CircleHelp size={20} />
                <span>{result.segmentationError}</span>
              </div>
            ) : result.segmentation ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginTop: 16 }}>
                {([
                  ['Microaneurysms', result.segmentation.microaneurysms],
                  ['Haemorrhages', result.segmentation.haemorrhages],
                  ['Exudates', result.segmentation.exudates]
                ] as const).map(([label, image]) => (
                  <div key={label} style={{ minWidth: 0 }}>
                    <span className="micro-label">{label}</span>
                    {image
                      ? <img src={image} alt={`${label} U-Net segmentation mask`} style={{ display: 'block', width: '100%', aspectRatio: '3 / 2', objectFit: 'contain', background: '#111', borderRadius: 10, marginTop: 10 }} />
                      : <p>No mask returned.</p>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-heatmap">
                <FileImage size={20} />
                <span>No segmentation masks were returned.</span>
              </div>
            )}
            <p>Experimental segmentation output for research and education only. Masks are not a diagnosis.</p>
          </article>
          <div className="disclaimer"><ShieldCheck size={16} /><span>{result.disclaimer || 'For research and education only. Not a diagnosis and must not guide treatment decisions.'}</span></div></section>}</section>
      <section className="method-section" id="method"><div className="method-title"><div className="step-label">FIELD NOTES <span>HOW THE REVIEW WORKS</span></div><h2>A simple sequence.<br /><em>Not a clinical verdict.</em></h2></div><div className="method-list"><article><span>01</span><div><h3>Prepare</h3><p>Decode the image, check dimensions, and review basic quality signals.</p></div><ArrowUpRight size={15} /></article><article><span>02</span><div><h3>Classify</h3><p>A trained model may estimate one of five diabetic-retinopathy grades.</p></div><ArrowUpRight size={15} /></article><article><span>03</span><div><h3>Inspect</h3><p>Grad-CAM can show regions associated with a model output, not a diagnosis.</p></div><ArrowUpRight size={15} /></article></div></section><footer className="footer"><a className="brand" href="#"><span className="brand-mark"><Eye size={15} /></span><span>retina<span className="brand-light">study</span></span></a><span>EDUCATIONAL RESEARCH PROTOTYPE · NOT FOR CLINICAL USE</span><span>IMAGE REVIEW WORKSPACE <i /></span></footer></main></div>
}
