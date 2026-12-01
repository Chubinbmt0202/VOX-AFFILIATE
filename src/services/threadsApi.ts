import { clearAccessToken, getAccessToken } from '../authToken'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'http://localhost:8080'

export const THREADS_MAX_TEXT_LENGTH = 500

export type ThreadsErrorAction = 'relogin' | 'connect' | 'reconnect' | 'none'

export class ThreadsApiError extends Error {
  readonly status: number
  readonly code?: string
  readonly action: ThreadsErrorAction
  readonly allowAutoRetry: boolean

  constructor(options: {
    message: string
    status: number
    code?: string
    action?: ThreadsErrorAction
    allowAutoRetry?: boolean
  }) {
    super(options.message)
    this.name = 'ThreadsApiError'
    this.status = options.status
    this.code = options.code
    this.action = options.action ?? 'none'
    this.allowAutoRetry = options.allowAutoRetry ?? false
  }
}

export interface PublishThreadsPostInput {
  text?: string
  imageUrl?: string
}

export interface PublishThreadsPostResponse {
  post: {
    id: string
  }
}

export interface ThreadsConnectedAccount {
  id: string
  platform: string
  externalAccountId: string
  externalAccountName: string
  tokenExpiresAt?: string
}

export interface ThreadsConnection {
  id: string
  status: string
  provider: string
  tokenExpiresAt: string
  scopes: string[]
  accounts: ThreadsConnectedAccount[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

async function parseJsonSafely(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return null
  }
}

function extractApiError(body: unknown): { message?: string; code?: string } {
  if (!isRecord(body)) {
    return {}
  }

  if (isRecord(body.error)) {
    return {
      message: typeof body.error.message === 'string' ? body.error.message : undefined,
      code: typeof body.error.code === 'string' ? body.error.code : undefined,
    }
  }

  return {
    message: typeof body.message === 'string' ? body.message : undefined,
    code: typeof body.code === 'string' ? body.code : undefined,
  }
}

export function isPublicHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'https:') {
      return false
    }
    const hostname = url.hostname.toLowerCase()
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname.endsWith('.local')
    ) {
      return false
    }
    return true
  } catch {
    return false
  }
}

/**
 * Tải ảnh từ thiết bị lên dịch vụ lưu trữ/CDN để lấy URL HTTPS công khai
 * trước khi gửi JSON đến POST /api/meta/threads/posts.
 */
export async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WebP...).')
  }

  const uploadEndpoint = import.meta.env.VITE_IMAGE_UPLOAD_URL?.trim()
  if (!uploadEndpoint) {
    throw new Error(
      'Chưa cấu hình dịch vụ lưu trữ/CDN để tải ảnh từ thiết bị (VITE_IMAGE_UPLOAD_URL). Vui lòng chọn ảnh từ thư viện hoặc nhập URL HTTPS công khai.',
    )
  }

  const accessToken = getAccessToken()
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(uploadEndpoint, {
    method: 'POST',
    headers: accessToken
      ? {
          Authorization: `Bearer ${accessToken}`,
        }
      : undefined,
    body: formData,
  })

  const data = await parseJsonSafely(response)

  if (!response.ok) {
    const apiError = extractApiError(data)
    throw new Error(apiError.message || `Tải ảnh lên CDN thất bại (${response.status}).`)
  }

  const uploadedUrl = isRecord(data)
    ? [data.imageUrl, data.url, data.secure_url].find(
        (candidate): candidate is string => typeof candidate === 'string',
      )
    : undefined

  if (!uploadedUrl || !isPublicHttpsUrl(uploadedUrl)) {
    throw new Error('Dịch vụ lưu trữ không trả về URL ảnh HTTPS công khai hợp lệ.')
  }

  return uploadedUrl
}

export async function fetchThreadsConnections(
  signal?: AbortSignal,
): Promise<ThreadsConnection[]> {
  const accessToken = getAccessToken()
  if (!accessToken) {
    throw new ThreadsApiError({
      status: 401,
      action: 'relogin',
      message: 'Phiên đăng nhập Vox đã hết hạn. Vui lòng đăng nhập lại.',
    })
  }

  const response = await fetch(`${API_BASE_URL}/api/meta/connections`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    signal,
  })

  const data = await parseJsonSafely(response)

  if (response.status === 401) {
    clearAccessToken()
    throw new ThreadsApiError({
      status: 401,
      action: 'relogin',
      message: 'Phiên đăng nhập Vox đã hết hạn hoặc thiếu JWT. Vui lòng đăng nhập lại.',
    })
  }

  if (!response.ok) {
    const apiError = extractApiError(data)
    throw new ThreadsApiError({
      status: response.status,
      code: apiError.code,
      message: apiError.message || `Không thể tải danh sách kết nối Threads (${response.status}).`,
    })
  }

  if (!isRecord(data) || !Array.isArray(data.connections)) {
    return []
  }

  return data.connections as ThreadsConnection[]
}

export async function publishThreadsPost(
  input: PublishThreadsPostInput,
): Promise<PublishThreadsPostResponse> {
  const accessToken = getAccessToken()
  if (!accessToken) {
    clearAccessToken()
    throw new ThreadsApiError({
      status: 401,
      action: 'relogin',
      message: 'JWT đăng nhập Vox thiếu hoặc đã hết hạn. Vui lòng đăng nhập lại.',
    })
  }

  const trimmedText = input.text?.trim()
  const trimmedImageUrl = input.imageUrl?.trim()

  if (!trimmedText && !trimmedImageUrl) {
    throw new ThreadsApiError({
      status: 400,
      message: 'Bài đăng Threads cần có nội dung chữ hoặc ít nhất 1 ảnh HTTPS công khai.',
    })
  }

  if (trimmedText && trimmedText.length > THREADS_MAX_TEXT_LENGTH) {
    throw new ThreadsApiError({
      status: 400,
      message: `Nội dung Threads tối đa ${THREADS_MAX_TEXT_LENGTH} ký tự (hiện tại ${trimmedText.length} ký tự).`,
    })
  }

  if (trimmedImageUrl && !isPublicHttpsUrl(trimmedImageUrl)) {
    throw new ThreadsApiError({
      status: 400,
      message:
        'Ảnh gửi lên Threads phải là URL HTTPS công khai (không dùng file cục bộ, blob hoặc localhost).',
    })
  }

  const payload: PublishThreadsPostInput = {}
  if (trimmedText) {
    payload.text = trimmedText
  }
  if (trimmedImageUrl) {
    payload.imageUrl = trimmedImageUrl
  }

  const response = await fetch(`${API_BASE_URL}/api/meta/threads/posts`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const data = await parseJsonSafely(response)

  if (!response.ok) {
    const apiError = extractApiError(data)
    const serverMsg = apiError.message

    switch (response.status) {
      case 401:
        clearAccessToken()
        throw new ThreadsApiError({
          status: 401,
          code: apiError.code,
          action: 'relogin',
          message:
            serverMsg || 'JWT Vox thiếu hoặc hết hạn. Vui lòng đăng nhập lại để tiếp tục.',
        })
      case 403:
        throw new ThreadsApiError({
          status: 403,
          code: apiError.code,
          action: 'reconnect',
          message:
            serverMsg ||
            'Kết nối Threads chưa có quyền đăng bài. Vui lòng kết nối hoặc cấp lại quyền trong Cài đặt & Liên kết API.',
        })
      case 404:
        throw new ThreadsApiError({
          status: 404,
          code: apiError.code,
          action: 'connect',
          message:
            serverMsg ||
            'Tài khoản Threads chưa được kết nối. Vui lòng kết nối tài khoản Threads trước khi đăng.',
        })
      case 409:
        throw new ThreadsApiError({
          status: 409,
          code: apiError.code,
          action: 'reconnect',
          message:
            serverMsg ||
            'Token Threads đã hết hạn. Vui lòng kết nối lại tài khoản Threads.',
        })
      case 502:
        throw new ThreadsApiError({
          status: 502,
          code: apiError.code,
          action: 'none',
          allowAutoRetry: false,
          message:
            serverMsg ||
            'Threads từ chối yêu cầu hoặc gặp lỗi từ máy chủ Threads (502). Hệ thống không tự động gửi lại để tránh đăng trùng bài.',
        })
      default:
        throw new ThreadsApiError({
          status: response.status,
          code: apiError.code,
          action: 'none',
          allowAutoRetry: false,
          message: serverMsg || 'Không đăng được bài lên Threads.',
        })
    }
  }

  if (!isRecord(data) || !isRecord(data.post) || typeof data.post.id !== 'string') {
    throw new ThreadsApiError({
      status: response.status,
      message: 'Backend trả về phản hồi đăng bài không hợp lệ (thiếu post.id).',
    })
  }

  return {
    post: {
      id: data.post.id,
    },
  }
}
