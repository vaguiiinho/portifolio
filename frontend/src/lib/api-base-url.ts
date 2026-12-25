function normalizeBaseUrl(value?: string | null) {
  const trimmed = value?.trim()

  if (!trimmed) {
    return undefined
  }

  return trimmed.replace(/\/$/, '')
}

function isAbsoluteBaseUrl(value?: string | null) {
  return Boolean(value?.match(/^https?:\/\//))
}

function isServerSide() {
  return typeof window === 'undefined'
}

/** Endereço da API acessível pelo navegador, também quando o HTML é montado no servidor. */
export function getPublicApiBaseUrl() {
  return normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL) ?? '/api'
}

export function getApiBaseUrlCandidates() {
  const publicBaseUrl = normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL)

  const primary = isServerSide()
    ? normalizeBaseUrl(process.env.API_INTERNAL_URL) ??
      (isAbsoluteBaseUrl(publicBaseUrl) ? publicBaseUrl : undefined) ??
      'http://api:3001'
    : getPublicApiBaseUrl()

  if (!isServerSide()) {
    return [primary]
  }

  if (primary === 'http://backend:3001') {
    return [primary]
  }

  return [primary, 'http://backend:3001', 'http://localhost:3001']
}

export function getApiBaseUrl() {
  return getApiBaseUrlCandidates()[0]
}

export async function fetchFromApi(path: string, init?: RequestInit) {
  const candidates = getApiBaseUrlCandidates()
  let lastError: unknown

  for (const baseUrl of candidates) {
    try {
      return await fetch(`${baseUrl}${path}`, init)
    } catch (error) {
      lastError = error
    }
  }

  throw lastError instanceof Error ? lastError : new Error('fetch failed')
}
