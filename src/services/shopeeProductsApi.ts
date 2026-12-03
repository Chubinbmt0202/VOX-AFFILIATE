import { clearAccessToken, getAccessToken } from '../authToken'
import { API_BASE_URL } from './threadsApi'

export interface ShopeeProductInput {
  url: string
  name: string
  imageUrl: string
  images: string[]
  price: number
  originalPrice: number
  commissionRate: number
  sales: number
  rating: number
  shopName: string
  affiliateShortUrl: string
}

export interface ShopeeProductRecord {
  id?: string | number
  itemId?: string | number
  shopId?: string | number
  url?: string
  productUrl?: string
  name: string
  imageUrl: string
  images: string[]
  price: number
  originalPrice: number
  discountPercent?: number
  commissionRate: number
  commissionAmount?: number
  sales: number
  rating: number
  shopName: string
  affiliateShortUrl: string
  isPosted?: boolean
  subIds?: string[]
  subId1?: string | null
  subId2?: string | null
  subId3?: string | null
  subId4?: string | null
}

export interface ShopeeProductSubmission extends ShopeeProductInput {
  subId1: string
  subId2: string
  subId3: string
  subId4: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isShopeeProductRecord(value: unknown): value is ShopeeProductRecord {
  return (
    isRecord(value) &&
    (typeof value.url === 'string' || typeof value.productUrl === 'string') &&
    typeof value.name === 'string' &&
    typeof value.imageUrl === 'string' &&
    Array.isArray(value.images) &&
    value.images.every((image) => typeof image === 'string') &&
    typeof value.price === 'number' &&
    typeof value.originalPrice === 'number' &&
    typeof value.commissionRate === 'number' &&
    typeof value.sales === 'number' &&
    typeof value.rating === 'number' &&
    typeof value.shopName === 'string' &&
    typeof value.affiliateShortUrl === 'string' &&
    (value.isPosted === undefined || typeof value.isPosted === 'boolean') &&
    (value.shopId === undefined ||
      typeof value.shopId === 'string' ||
      typeof value.shopId === 'number') &&
    (value.discountPercent === undefined || typeof value.discountPercent === 'number') &&
    (value.commissionAmount === undefined || typeof value.commissionAmount === 'number') &&
    (value.id === undefined || typeof value.id === 'string' || typeof value.id === 'number') &&
    (value.itemId === undefined ||
      typeof value.itemId === 'string' ||
      typeof value.itemId === 'number') &&
    (value.subIds === undefined ||
      (Array.isArray(value.subIds) && value.subIds.every((subId) => typeof subId === 'string'))) &&
    (value.subId1 === undefined || value.subId1 === null || typeof value.subId1 === 'string') &&
    (value.subId2 === undefined || value.subId2 === null || typeof value.subId2 === 'string') &&
    (value.subId3 === undefined || value.subId3 === null || typeof value.subId3 === 'string') &&
    (value.subId4 === undefined || value.subId4 === null || typeof value.subId4 === 'string')
  )
}

function getErrorMessage(data: unknown): string | undefined {
  if (!isRecord(data)) return undefined

  const error = data.error
  if (typeof error === 'string') return error
  if (isRecord(error) && typeof error.message === 'string') return error.message
  return typeof data.message === 'string' ? data.message : undefined
}

async function parseJsonSafely(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return null
  }
}

function extractProducts(data: unknown): ShopeeProductRecord[] {
  let products: unknown = null
  if (Array.isArray(data)) {
    products = data
  } else if (isRecord(data)) {
    if (Array.isArray(data.products)) {
      products = data.products
    } else if (Array.isArray(data.data)) {
      products = data.data
    } else if (isRecord(data.data) && Array.isArray(data.data.products)) {
      products = data.data.products
    }
  }

  if (!Array.isArray(products) || !products.every(isShopeeProductRecord)) {
    throw new Error('Dữ liệu danh sách sản phẩm Shopee từ backend không đúng định dạng.')
  }
  return products
}

export async function fetchShopeeProducts(): Promise<ShopeeProductRecord[]> {
  const accessToken = getAccessToken()
  if (!accessToken) {
    throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
  }

  const response = await fetch(`${API_BASE_URL}/api/shopee/products`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })

  if (response.status === 401) {
    clearAccessToken()
  }
  const data = await parseJsonSafely(response)
  if (!response.ok) {
    throw new Error(
      getErrorMessage(data) || `Không thể tải danh sách sản phẩm Shopee (HTTP ${response.status}).`,
    )
  }
  return extractProducts(data)
}

export async function submitShopeeProduct(
  product: ShopeeProductSubmission,
): Promise<void> {
  const accessToken = getAccessToken()
  if (!accessToken) {
    throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
  }

  const response = await fetch(`${API_BASE_URL}/api/shopee/products`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(product),
  })

  if (response.status === 401) {
    clearAccessToken()
  }
  if (!response.ok) {
    const data = await parseJsonSafely(response)
    throw new Error(
      getErrorMessage(data) || `Không thể gửi thông tin sản phẩm Shopee (HTTP ${response.status}).`,
    )
  }
}
