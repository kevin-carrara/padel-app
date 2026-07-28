import { NextRequest, NextResponse } from 'next/server'

interface Window {
  count: number
  resetAt: number
}

const store = new Map<string, Window>()

// Evict expired entries to keep memory bounded (runs on every check)
function evict(now: number) {
  for (const [key, w] of store) {
    if (now > w.resetAt) store.delete(key)
  }
}

export interface RateLimitOptions {
  /** Max requests allowed per window */
  limit: number
  /** Window length in milliseconds */
  windowMs: number
}

export interface RateLimitResult {
  success: boolean
  remaining: number
  resetAt: number
}

/**
 * In-memory sliding-window rate limiter keyed by IP + route key.
 * Suitable for single-instance deployments (no Redis required).
 */
export function rateLimit(
  req: NextRequest,
  routeKey: string,
  options: RateLimitOptions,
): RateLimitResult {
  const { limit, windowMs } = options
  const now = Date.now()
  evict(now)

  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    req.headers.get('x-real-ip') ??
    'unknown'

  const key = `${routeKey}:${ip}`
  const window = store.get(key)

  if (!window || now > window.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs })
    return { success: true, remaining: limit - 1, resetAt: now + windowMs }
  }

  window.count += 1
  const remaining = Math.max(0, limit - window.count)
  return { success: window.count <= limit, remaining, resetAt: window.resetAt }
}

/** Returns a 429 response with rate-limit headers. */
export function rateLimitExceeded(resetAt: number): NextResponse {
  const retryAfter = Math.ceil((resetAt - Date.now()) / 1000)
  return NextResponse.json(
    { error: 'Too many requests. Please try again later.' },
    {
      status: 429,
      headers: {
        'Retry-After': String(retryAfter),
        'X-RateLimit-Limit': '0',
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': String(Math.ceil(resetAt / 1000)),
      },
    },
  )
}
