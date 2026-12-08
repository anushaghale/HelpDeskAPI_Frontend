const STATUS_MESSAGES = {
  400: 'Please review the information and try again.',
  401: 'Authentication failed. Check your credentials or sign in again.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested item could not be found.',
  405: 'This API endpoint does not accept the requested HTTP method.',
  500: 'The server encountered an error. Please try again later.',
}

const MESSAGE_FIELDS = new Set([
  'message',
  'detail',
  'title',
  'error',
  'errors',
  'errordescription',
  'error_description',
  'validationerrors',
])

const METADATA_FIELDS = new Set(['type', 'status', 'traceid', 'instance'])

function extractMessages(value, key = '') {
  if (typeof value === 'string') {
    return value.trim() && !METADATA_FIELDS.has(key.toLowerCase()) ? [value.trim()] : []
  }
  if (Array.isArray(value)) {
    return value.flatMap((item) => extractMessages(item, key))
  }
  if (!value || typeof value !== 'object') return []

  const entries = Object.entries(value)
  const preferred = entries.filter(([field]) =>
    MESSAGE_FIELDS.has(field.toLowerCase()),
  )
  const candidates = preferred.length
    ? preferred
    : entries.filter(([field]) => !METADATA_FIELDS.has(field.toLowerCase()))

  return candidates.flatMap(([field, content]) => extractMessages(content, field))
}

function responseMessages(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return extractMessages(body)
  }

  const entries = Object.entries(body)
  const validation = entries
    .filter(([field]) =>
      ['errors', 'validationerrors'].includes(field.toLowerCase()),
    )
    .flatMap(([field, value]) => extractMessages(value, field))

  if (!validation.length) return extractMessages(body)

  const context = entries
    .filter(([field]) =>
      ['message', 'detail', 'error', 'errordescription', 'error_description'].includes(
        field.toLowerCase(),
      ),
    )
    .flatMap(([field, value]) => extractMessages(value, field))

  return [...context, ...validation]
}

function methodNotAllowedMessage(error) {
  const method = error.config?.method?.toUpperCase() ?? 'Request'
  const url = error.config?.url
  const headers = error.response?.headers
  const allowed =
    headers?.get?.('allow') ??
    headers?.allow ??
    headers?.Allow
  const request = url ? `${method} ${url}` : method

  return allowed
    ? `${request} is not supported by the API. The endpoint allows: ${allowed}.`
    : `${request} is not supported by the API. Verify the backend route and HTTP method.`
}

export function getApiErrorMessage(error) {
  if (error?.message?.startsWith('Set VITE_API_BASE_URL')) return error.message

  const response = error?.response
  const body = response?.data

  const messages = [...new Set(responseMessages(body))]
  if (messages.length) return messages.join(' ')

  if (response?.status === 405) return methodNotAllowedMessage(error)
  if (response?.status && STATUS_MESSAGES[response.status]) {
    return STATUS_MESSAGES[response.status]
  }
  if (!response) {
    return 'Could not reach the API. Check its URL, TLS certificate, and CORS configuration.'
  }
  return 'Something went wrong. Please try again.'
}
