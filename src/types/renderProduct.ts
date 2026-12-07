export interface RenderProductPrefill {
  name: string
  productId: string
  url: string
  imageUrl?: string
  images: string[]
  price: number
  commissionRate: number
  commissionAmount?: number
  shopName?: string
}
