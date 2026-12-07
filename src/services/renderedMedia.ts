export interface SavedRenderedImage {
  id: string
  productId: string
  productName: string
  productImage?: string
  image: string
  price: number
  commissionRate: number
  shopName?: string
  ratio: string
  createdAt: string
}

const STORAGE_KEY = 'vox-affiliate-rendered-images'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isSavedRenderedImage(value: unknown): value is SavedRenderedImage {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.productId === 'string' &&
    typeof value.productName === 'string' &&
    (value.productImage === undefined || typeof value.productImage === 'string') &&
    typeof value.image === 'string' &&
    typeof value.price === 'number' &&
    typeof value.commissionRate === 'number' &&
    (value.shopName === undefined || typeof value.shopName === 'string') &&
    typeof value.ratio === 'string' &&
    typeof value.createdAt === 'string'
  )
}

export function getSavedRenderedImages(): SavedRenderedImage[] {
  const saved = window.localStorage.getItem(STORAGE_KEY)
  if (!saved) return []

  const parsed: unknown = JSON.parse(saved)
  if (!Array.isArray(parsed) || !parsed.every(isSavedRenderedImage)) {
    throw new Error('Dữ liệu ảnh render trong bộ nhớ không hợp lệ.')
  }
  return parsed
}

export function saveRenderedImages(images: SavedRenderedImage[]): void {
  const current = getSavedRenderedImages()
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...images, ...current]))
}
