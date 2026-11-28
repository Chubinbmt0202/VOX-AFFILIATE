export interface DealProduct {
  key: string
  image: string
  name: string
  store: string
  storeVerified: boolean
  storeType: 'mall' | 'preferred' | 'normal'
  tags: string[]
  price: number
  originalPrice: number
  discountPct: number
  hasVoucher?: string
  commissionBase: number
  commissionXtra: number
  commissionTotal: number
  commissionTotalXtra: number
  commissionTrend: 'up' | 'down' | 'stable'
  salesPerDay: number
  stock: number
  stockMax: number
  stockStatus: 'hot' | 'normal' | 'low'
  rating: number
  ratingCount: number
  ratingTrend: number
  convRate: number
  returnRate: number
  isObsidian?: boolean
}

export interface DealShop {
  key: string
  name: string
  storeType: 'mall' | 'preferred' | 'normal'
  category: string
  commissionBase: number
  commissionShopXtra: number
  commissionTotal: number
  daysRemaining: number
  activePeriod: string
  rating: number
  followers: string
  productCount: number
  isSelected?: boolean
}

export const DEAL_FILTER_TAGS = [
  { key: 'all', label: 'Tất cả Deal Xtra' },
  { key: 'flash', label: '🔥 Sắp Cháy Hàng (Flash Rush)' },
  { key: 'spike', label: '📈 Hoa Hồng Đột Biến (>25%)' },
] as const

export const DEAL_SHOPS: DealShop[] = [
  {
    key: 'lock-lock',
    name: 'Lock&Lock Official Store',
    storeType: 'mall',
    category: 'Gia dụng & nhà bếp',
    commissionBase: 10,
    commissionShopXtra: 15,
    commissionTotal: 25,
    daysRemaining: 33,
    activePeriod: '01/12 – 31/12',
    rating: 4.9,
    followers: '1.2M',
    productCount: 142,
    isSelected: true,
  },
  {
    key: 'dermcare',
    name: 'DermCare Vietnam Official',
    storeType: 'preferred',
    category: 'Mỹ phẩm & skincare',
    commissionBase: 11.5,
    commissionShopXtra: 24,
    commissionTotal: 35.5,
    daysRemaining: 7,
    activePeriod: '25/11 – 01/12',
    rating: 4.95,
    followers: '860K',
    productCount: 86,
  },
  {
    key: 'sonic-care',
    name: 'Sonic Care Tech Global',
    storeType: 'preferred',
    category: 'Chăm sóc cá nhân',
    commissionBase: 10,
    commissionShopXtra: 18,
    commissionTotal: 28,
    daysRemaining: 2,
    activePeriod: '29/11 – 01/12',
    rating: 4.88,
    followers: '82K',
    productCount: 38,
  },
  {
    key: 'baseus',
    name: 'Baseus Flagship Store',
    storeType: 'mall',
    category: 'Điện tử & phụ kiện',
    commissionBase: 11,
    commissionShopXtra: 17.5,
    commissionTotal: 28.5,
    daysRemaining: 17,
    activePeriod: '15/11 – 15/12',
    rating: 4.92,
    followers: '1.2M',
    productCount: 215,
  },
  {
    key: 'ergomaster',
    name: 'ErgoMaster Official',
    storeType: 'mall',
    category: 'Nội thất & bàn ghế',
    commissionBase: 11.5,
    commissionShopXtra: 19,
    commissionTotal: 30.5,
    daysRemaining: 22,
    activePeriod: '10/11 – 20/12',
    rating: 4.96,
    followers: '302K',
    productCount: 24,
  },
  {
    key: 'vu-xuan-anh',
    name: 'Vũ Xuân Anh Store',
    storeType: 'preferred',
    category: 'Thời trang',
    commissionBase: 10,
    commissionShopXtra: 12,
    commissionTotal: 22,
    daysRemaining: 12,
    activePeriod: '21/11 – 10/12',
    rating: 4.8,
    followers: '48K',
    productCount: 63,
    isSelected: true,
  },
]

export const DEAL_PRODUCTS: DealProduct[] = [
  {
    key: '1',
    image: '',
    name: 'Nồi Chiên Không Dầu Điện Tử Visual Glass 6.5L',
    store: 'Lock&Lock Official Store',
    storeVerified: true,
    storeType: 'mall',
    tags: ['Gia dụng thông minh', 'Gọi từ Xtra Shopee'],
    price: 1290000,
    originalPrice: 2190000,
    discountPct: 41,
    commissionBase: 10,
    commissionXtra: 15,
    commissionTotal: 25.0,
    commissionTotalXtra: 322500,
    commissionTrend: 'up',
    salesPerDay: 310,
    stock: 420,
    stockMax: 650,
    stockStatus: 'hot',
    rating: 4.9,
    ratingCount: 3140,
    ratingTrend: 100,
    convRate: 8.2,
    returnRate: 0.5,
    isObsidian: true,
  },
  {
    key: '2',
    image: '',
    name: 'Serum B5 Phục Hồi Da Cấp Ẩm Chuyên Sâu DermCare 30ml',
    store: 'DermCare Vietnam Official',
    storeVerified: true,
    storeType: 'preferred',
    tags: ['My phẩm skincare', 'Voucher Live Độc Quyền'],
    price: 288000,
    originalPrice: 416000,
    discountPct: 31,
    hasVoucher: 'Voucher Live Độc Quyền',
    commissionBase: 11.5,
    commissionXtra: 19,
    commissionTotal: 30.5,
    commissionTotalXtra: 88145,
    commissionTrend: 'up',
    salesPerDay: 1420,
    stock: 400,
    stockMax: 440,
    stockStatus: 'hot',
    rating: 4.95,
    ratingCount: 5140,
    ratingTrend: -3,
    convRate: 7.8,
    returnRate: 0.3,
    isObsidian: false,
  },
  {
    key: '3',
    image: '',
    name: 'Bàn Chải Điện Sóng Âm Sonic X Pro Wave',
    store: 'Sonic Care Tech Global',
    storeVerified: true,
    storeType: 'mall',
    tags: ['Chăm sóc cá nhân', 'Top Đáng Dùng Bot'],
    price: 489000,
    originalPrice: 890000,
    discountPct: 45,
    commissionBase: 10,
    commissionXtra: 18,
    commissionTotal: 28.0,
    commissionTotalXtra: 136920,
    commissionTrend: 'stable',
    salesPerDay: 680,
    stock: 760,
    stockMax: 900,
    stockStatus: 'normal',
    rating: 4.88,
    ratingCount: 1140,
    ratingTrend: 0,
    convRate: 6.1,
    returnRate: 0.9,
    isObsidian: false,
  },
  {
    key: '4',
    image: '',
    name: 'Tai Nghe Bluetooth ANC Chống Ồn Baseus Space V4',
    store: 'Baseus Flagship Store',
    storeVerified: true,
    storeType: 'mall',
    tags: ['Điện tử & Phụ kiện', 'Giảm thêm 15%'],
    price: 549000,
    originalPrice: 849000,
    discountPct: 35,
    commissionBase: 11,
    commissionXtra: 17.5,
    commissionTotal: 28.5,
    commissionTotalXtra: 156465,
    commissionTrend: 'up',
    salesPerDay: 920,
    stock: 1400,
    stockMax: 1600,
    stockStatus: 'normal',
    rating: 4.92,
    ratingCount: 3140,
    ratingTrend: 100,
    convRate: 9.0,
    returnRate: 0.6,
    isObsidian: true,
  },
  {
    key: '5',
    image: '',
    name: 'Ghế Công Thái Học Ergonomic Lumbar Pro',
    store: 'ErgoMaster Official',
    storeVerified: true,
    storeType: 'mall',
    tags: ['Nội thất & Bàn ghế', 'Độc Quyền Obsidian'],
    price: 1890000,
    originalPrice: 3200000,
    discountPct: 42,
    commissionBase: 11.5,
    commissionXtra: 18.5,
    commissionTotal: 30.5,
    commissionTotalXtra: 564250,
    commissionTrend: 'up',
    salesPerDay: 105,
    stock: 358,
    stockMax: 500,
    stockStatus: 'normal',
    rating: 4.96,
    ratingCount: 5140,
    ratingTrend: 100,
    convRate: 5.3,
    returnRate: 0.4,
    isObsidian: true,
  },
]
