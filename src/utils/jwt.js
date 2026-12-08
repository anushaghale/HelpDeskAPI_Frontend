const CLAIMS = {
  id: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier',
  name: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name',
  role: 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role',
}

export function decodeJwtPayload(token) {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null

    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const binary = window.atob(padded)
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }
}

export function createAuthSession(token, responseUser = {}) {
  if (typeof token !== 'string') {
    throw new Error('The login response did not include a JWT token.')
  }

  const claims = decodeJwtPayload(token)
  const expiresAt = Number(claims?.exp) * 1000
  const role = claims?.[CLAIMS.role]

  if (
    !claims ||
    !Number.isFinite(expiresAt) ||
    expiresAt <= Date.now() ||
    !claims[CLAIMS.id] ||
    !claims[CLAIMS.name] ||
    !['Admin', 'Employee', 'Technician'].includes(role)
  ) {
    throw new Error('The server returned an invalid or expired authentication token.')
  }

  return {
    token,
    expiresAt,
    user: {
      id: claims[CLAIMS.id],
      name: claims[CLAIMS.name],
      email: responseUser.email ?? '',
      role,
    },
  }
}
