import fs from 'node:fs'
import type { NextRequest } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function getMlBaseUrl(): string {
  if (process.env.ML_INTERNAL_URL) {
    return process.env.ML_INTERNAL_URL.replace(/\/$/, '')
  }
  const inDocker = fs.existsSync('/.dockerenv')
  return inDocker ? 'http://ml-service:8000' : 'http://localhost:8000'
}

async function proxyMlRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params
  const targetUrl = `${getMlBaseUrl()}/${path.join('/')}${req.nextUrl.search}`

  const headers = new Headers()
  const contentType = req.headers.get('content-type')
  if (contentType) headers.set('content-type', contentType)

  const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
  const body = hasBody ? await req.arrayBuffer() : undefined

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
      signal: AbortSignal.timeout(125000),
    })

    const responseHeaders = new Headers()
    const upstreamType = upstream.headers.get('content-type')
    if (upstreamType) responseHeaders.set('content-type', upstreamType)

    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    })
  } catch (error) {
    return Response.json(
      {
        detail: 'ML service is unreachable.',
        error: error instanceof Error ? error.message : 'Connection failed',
      },
      { status: 502 }
    )
  }
}

export const GET = proxyMlRequest
export const POST = proxyMlRequest
