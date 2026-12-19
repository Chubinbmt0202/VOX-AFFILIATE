import { clearAccessToken, getAccessToken } from '../authToken'
import { API_BASE_URL } from './threadsApi'

export type ManualPostChannel = 'OUTFIT_MALE' | 'OUTFIT_FEMALE' | 'DESK_SETUP'
export type ManualPostStatus = 'DRAFT' | 'SCHEDULED' | 'PUBLISHED'

export interface ManualPostProductInput {
  name: string | null
  imageUrl: string | null
  price: number | null
  shopeeLink: string | null
  commissionRate: number | null
}

export interface ManualPostProductResponse extends ManualPostProductInput {
  id: string
  estimatedCommission: number | null
}

export interface ManualPostResponse {
  id: string
  postCode: string
  channel: ManualPostChannel
  postDate: string | null
  postTime: string | null
  status: ManualPostStatus
  title: string | null
  caption: string | null
  collectionLink: string | null
  threadsLink: string | null
  scheduleNote: string | null
  products: ManualPostProductResponse[]
  estimatedCommissionTotal: number | null
  createdAt: string
  updatedAt: string
}

export interface ManualPostInput {
  channel?: ManualPostChannel
  postDate?: string | null
  postTime?: string | null
  status?: ManualPostStatus
  title?: string | null
  caption?: string | null
  collectionLink?: string | null
  threadsLink?: string | null
  scheduleNote?: string | null
  products?: ManualPostProductInput[]
}

export interface ManualPostsListResponse {
  posts: ManualPostResponse[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface ManualPostsQuery {
  channel?: ManualPostChannel
  status?: ManualPostStatus
  search?: string
  page?: number
  pageSize?: number
}

export function resolveManualPostImageUrl(imageUrl: string, storageKey?: string): string {
  const value = imageUrl.trim()
  try {
    const url = new URL(value, `${API_BASE_URL}/`)
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return url.href
    }
  } catch {
    // Fall back to the storage key below when the backend returns a malformed URL.
  }

  if (storageKey) {
    const safeKey = storageKey.replace(/^\/+/, '')
    return new URL(`/uploads/${safeKey}`, API_BASE_URL).href
  }
  return value
}

export function manualPostImageRequiresAuth(imageUrl: string): boolean {
  try {
    return new URL(resolveManualPostImageUrl(imageUrl)).origin === new URL(API_BASE_URL).origin
  } catch {
    return false
  }
}

function sniffImageType(bytes: Uint8Array): string | null {
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return 'image/png'
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg'
  }
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
    return 'image/gif'
  }
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46
    && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return 'image/webp'
  }
  return null
}

export async function fetchManualPostImage(
  imageUrl: string,
  signal?: AbortSignal,
): Promise<Blob> {
  const accessToken = getAccessToken()
  if (!accessToken) {
    throw new Error('Phiên đăng nhập Vox đã hết hạn. Vui lòng đăng nhập lại để xem ảnh.')
  }

  const response = await fetch(resolveManualPostImageUrl(imageUrl), {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  })
  if (response.status === 401) {
    clearAccessToken()
  }
  if (!response.ok) {
    throw new Error(`Không thể tải ảnh sản phẩm từ máy chủ (${response.status}).`)
  }

  const blob = await response.blob()
  const contentType = (response.headers.get('content-type') || blob.type).split(';')[0].trim()
  if (contentType.startsWith('image/')) {
    return blob
  }
  const detectedType = sniffImageType(new Uint8Array(await blob.slice(0, 12).arrayBuffer()))
  if (detectedType) {
    return new Blob([blob], { type: detectedType })
  }
  throw new Error('Đường dẫn ảnh sản phẩm không trả về dữ liệu hình ảnh.')
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

async function parseJson(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return null
  }
}

function getErrorMessage(body: unknown, status: number): string {
  if (isRecord(body) && isRecord(body.error) && typeof body.error.message === 'string') {
    return body.error.message
  }
  return `Yêu cầu quản lý bài đăng thất bại (${status}).`
}

async function request<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
    body?: BodyInit
    contentType?: string
    signal?: AbortSignal
  } = {},
): Promise<T> {
  const accessToken = getAccessToken()
  if (!accessToken) {
    throw new Error('Phiên đăng nhập Vox đã hết hạn. Vui lòng đăng nhập lại.')
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(options.contentType ? { 'Content-Type': options.contentType } : {}),
    },
    ...(options.body === undefined ? {} : { body: options.body }),
    ...(options.signal ? { signal: options.signal } : {}),
  })

  const body = response.status === 204 ? null : await parseJson(response)
  if (response.status === 401) {
    clearAccessToken()
  }
  if (!response.ok) {
    throw new Error(getErrorMessage(body, response.status))
  }
  if (response.status !== 204 && body === null) {
    throw new Error('Backend trả về JSON không hợp lệ khi quản lý bài đăng.')
  }
  return body as T
}

function postFromResponse(body: unknown): ManualPostResponse {
  if (!isRecord(body) || !isRecord(body.post)) {
    throw new Error('Backend trả về dữ liệu bài đăng không hợp lệ.')
  }
  return body.post as unknown as ManualPostResponse
}

export async function listManualPosts(
  query: ManualPostsQuery = {},
  signal?: AbortSignal,
): Promise<ManualPostsListResponse> {
  const searchParams = new URLSearchParams()
  if (query.channel) searchParams.set('channel', query.channel)
  if (query.status) searchParams.set('status', query.status)
  if (query.search?.trim()) searchParams.set('search', query.search.trim())
  searchParams.set('page', String(query.page ?? 1))
  searchParams.set('pageSize', String(query.pageSize ?? 20))

  const body: unknown = await request(
    `/api/manual-posts?${searchParams.toString()}`,
    { signal },
  )
  if (
    !isRecord(body)
    || !Array.isArray(body.posts)
    || typeof body.total !== 'number'
    || typeof body.page !== 'number'
    || typeof body.pageSize !== 'number'
    || typeof body.totalPages !== 'number'
  ) {
    throw new Error('Backend trả về danh sách bài đăng không hợp lệ.')
  }
  return body as unknown as ManualPostsListResponse
}

export async function getManualPost(id: string): Promise<ManualPostResponse> {
  return postFromResponse(await request(`/api/manual-posts/${encodeURIComponent(id)}`))
}

export async function createManualPost(input: ManualPostInput): Promise<ManualPostResponse> {
  return postFromResponse(await request('/api/manual-posts', {
    method: 'POST',
    contentType: 'application/json',
    body: JSON.stringify(input),
  }))
}

export async function updateManualPost(
  id: string,
  input: ManualPostInput,
): Promise<ManualPostResponse> {
  return postFromResponse(await request(`/api/manual-posts/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    contentType: 'application/json',
    body: JSON.stringify(input),
  }))
}

export async function deleteManualPost(id: string): Promise<void> {
  await request(`/api/manual-posts/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export async function uploadManualPostImage(
  file: File,
): Promise<{ imageUrl: string; storageKey: string }> {
  const allowedTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Ảnh sản phẩm phải là PNG, JPEG, GIF hoặc WebP.')
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Ảnh sản phẩm không được vượt quá 5 MB.')
  }

  const formData = new FormData()
  formData.append('file', file)
  const body: unknown = await request('/api/manual-posts/product-images', {
    method: 'POST',
    body: formData,
  })
  if (
    !isRecord(body)
    || typeof body.imageUrl !== 'string'
    || typeof body.storageKey !== 'string'
  ) {
    throw new Error('Backend trả về thông tin ảnh sản phẩm không hợp lệ.')
  }
  return {
    imageUrl: resolveManualPostImageUrl(body.imageUrl, body.storageKey),
    storageKey: body.storageKey,
  }
}
