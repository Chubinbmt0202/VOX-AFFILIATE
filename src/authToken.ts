const ACCESS_TOKEN_KEY = 'vox-access-token'
const ACCESS_TOKEN_EXPIRY_KEY = 'vox-access-token-expiry'

export function getAccessToken(): string | null {
  const accessToken = window.localStorage.getItem(ACCESS_TOKEN_KEY)
  const expiry = Number(window.localStorage.getItem(ACCESS_TOKEN_EXPIRY_KEY))

  if (!accessToken || !Number.isFinite(expiry) || expiry <= Date.now()) {
    clearAccessToken()
    return null
  }

  return accessToken
}

export function saveAccessToken(accessToken: string, expiresIn: number): void {
  window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  window.localStorage.setItem(
    ACCESS_TOKEN_EXPIRY_KEY,
    String(Date.now() + expiresIn * 1000),
  )
}

export function clearAccessToken(): void {
  window.localStorage.removeItem(ACCESS_TOKEN_KEY)
  window.localStorage.removeItem(ACCESS_TOKEN_EXPIRY_KEY)
}
