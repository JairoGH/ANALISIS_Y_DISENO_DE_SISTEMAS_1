export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

export function getAccessToken() {
  return localStorage.getItem('access') || localStorage.getItem('token')
}

export function logout() {
  localStorage.removeItem('access')
  localStorage.removeItem('refresh')
  localStorage.removeItem('token')
  localStorage.removeItem('rol')
  localStorage.clear()
  sessionStorage.clear()
  window.location.replace('/login')
}

export function authHeaders(extraHeaders = {}) {
  const token = getAccessToken()
  return {
    ...extraHeaders,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

export async function parseApiResponse(response) {
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    return {}
  }
  return response.json()
}

export function getApiError(data, fallback = 'No se pudo completar la solicitud.') {
  if (!data) return fallback
  if (typeof data.error === 'string') return data.error
  if (typeof data.detail === 'string') return data.detail
  if (typeof data.mensaje === 'string') return data.mensaje

  const firstKey = Object.keys(data)[0]
  const firstValue = firstKey ? data[firstKey] : null
  if (Array.isArray(firstValue)) return `${firstKey}: ${firstValue.join(' ')}`
  if (typeof firstValue === 'string') return `${firstKey}: ${firstValue}`
  return fallback
}

export function normalizeMediaUrl(value) {
  if (!value) return ''

  if (value.startsWith('/media/')) return value
  if (value.startsWith('media/')) return `/${value}`

  try {
    const url = new URL(value)
    if (url.pathname.startsWith('/media/')) {
      return `${window.location.origin}${url.pathname}`
    }
    return value
  } catch {
    return value
  }
}

export const getSafeMediaUrl = (path) => {
  if (!path) return null;
  
  if (path.startsWith("http")) {
    return path.replace("http://backend:8000", "http://localhost:8000");
  }

  return `http://localhost:8000${path}`;
};