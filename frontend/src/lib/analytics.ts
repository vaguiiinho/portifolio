import { getApiBaseUrl } from './api-base-url'

const VISIT_SESSION_KEY = 'portfolio:visit-registered'

function isBrowser() {
  return typeof window !== 'undefined'
}

function post(path: string, body?: string) {
  const url = `${getApiBaseUrl()}${path}`

  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    const payload = body ? new Blob([body], { type: 'application/json' }) : undefined
    if (navigator.sendBeacon(url, payload)) return
  }

  void fetch(url, {
    method: 'POST',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body,
    keepalive: true,
  }).catch(() => undefined)
}

export function trackStatsEvent(key: string, increment = 1) {
  const normalizedKey = key.trim()
  if (!isBrowser() || !normalizedKey) return

  post('/stats/events', JSON.stringify({ key: normalizedKey, increment }))
}

function readSessionFlag() {
  try {
    return window.sessionStorage.getItem(VISIT_SESSION_KEY) === '1'
  } catch {
    return false
  }
}

function writeSessionFlag() {
  try {
    window.sessionStorage.setItem(VISIT_SESSION_KEY, '1')
  } catch {
    // Storage may be unavailable (private mode); counting once per page load is acceptable.
  }
}

/** Registers one visit per browser session (tab), feeding "Visitas rastreadas". */
export function registerVisit() {
  if (!isBrowser() || readSessionFlag()) return

  writeSessionFlag()
  post('/stats/visits')
}
