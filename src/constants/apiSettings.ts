export interface ApiScopeItem {
  scope: string
  description: string
}

export interface ActiveShopeeApiItem {
  key: string
  operationType: 'Mutation' | 'Query'
  name: string
  description: string
  category: string
  endpoint: string
  frequency: string
  status: string
}

export const SHOPEE_API_CONFIG = {
  partnerId: '889201',
  partnerName: 'VOX Affiliate Enterprise',
  environment: 'Shopee Production v2',
  gatewayEndpoint: 'https://partner.shopeemobile.com/api/v2',
  tokenRemaining: 'Còn 18 ngày 12h (KMS Tự Refresh)',
  signatureAlgorithm: 'HMAC-SHA256 Base64 Header',
  rateLimitUsed: 382450,
  rateLimitTotal: 1000000,
  rateLimitPercent: 38.2,
  defaultSecretKey: 'shpk_live_98f2a4c71d0e8b34a6e19c52f704d81a',
  webhookUrl: 'https://app.vox.vn/webhook/shopee/conversion',
  webhookSecret: 'whsec_shopee_live_79a29e102f48',
  oauthRedirectUrl: 'https://app.vox.vn/api/auth/shopee/callback',
  outboundIps: ['103.145.2.45', '103.145.2.46', '14.225.19.88'],
  webhookEvents: [
    'Đơn phát sinh mới',
    'Đơn giao thành công',
    'Cắt hoa hồng / Hủy đơn',
  ],
  auditId: 'SEC-2026-9982',
} as const

export const SHOPEE_API_SCOPES: ApiScopeItem[] = [
  {
    scope: 'shopee.affiliate.generate_link',
    description: 'Tạo shortlink & deep-link gắn Sub_ID',
  },
  {
    scope: 'shopee.affiliate.order_report',
    description: 'Báo cáo đối soát đơn hàng & doanh thu',
  },
  {
    scope: 'shopee.affiliate.product_offer',
    description: 'Bóc tách deal Xtra & đồng bộ catalog',
  },
  {
    scope: 'shopee.affiliate.commission_rate',
    description: 'Cảnh báo & phát hiện cắt giảm hoa hồng',
  },
]

export const ACTIVE_SHOPEE_APIS: ActiveShopeeApiItem[] = [
  {
    key: 'generate-short-link',
    operationType: 'Mutation',
    name: 'generateShortLink',
    description: 'Chuyển đổi link sản phẩm Shopee sang shortlink Affiliate gắn Sub_ID tracking',
    category: 'Tạo Link',
    endpoint: 'POST /graphql',
    frequency: 'Theo lượt gắn Sub_ID',
    status: 'Đang sử dụng',
  },
  {
    key: 'product-offer-v2',
    operationType: 'Query',
    name: 'productOfferV2',
    description: 'Lấy danh sách sản phẩm, giá bán, tỷ lệ hoa hồng mặc định & hoa hồng Xtra',
    category: 'Sản Phẩm & Deal',
    endpoint: 'POST /graphql',
    frequency: 'Đồng bộ mỗi 15 phút',
    status: 'Đang sử dụng',
  },
  {
    key: 'shopee-offer-v2',
    operationType: 'Query',
    name: 'shopeeOfferV2',
    description: 'Lấy danh sách chiến dịch Flash Sale, voucher độc quyền & khuyến mãi Shopee',
    category: 'Chiến Dịch & Voucher',
    endpoint: 'POST /graphql',
    frequency: 'Đồng bộ mỗi 30 phút',
    status: 'Đang sử dụng',
  },
  {
    key: 'shop-offer-v2',
    operationType: 'Query',
    name: 'shopOfferV2',
    description: 'Tra cứu Shopee Mall, Shop Yêu Thích & mức hoa hồng Xtra theo từng shop',
    category: 'Shop & Hoa Hồng',
    endpoint: 'POST /graphql',
    frequency: 'Đồng bộ mỗi 1 giờ',
    status: 'Đang sử dụng',
  },
  {
    key: 'conversion-report',
    operationType: 'Query',
    name: 'conversionReport',
    description: 'Truy vấn click, đơn hàng phát sinh & hoa hồng tạm tính theo Sub_ID',
    category: 'Đơn Hàng & Đối Soát',
    endpoint: 'POST /graphql',
    frequency: 'Đối soát mỗi 5 phút',
    status: 'Đang sử dụng',
  },
  {
    key: 'validated-report',
    operationType: 'Query',
    name: 'validatedReport',
    description: 'Lấy dữ liệu đơn hàng đã hoàn tất và hoa hồng thực nhận để chốt đối soát',
    category: 'Đơn Hàng & Đối Soát',
    endpoint: 'POST /graphql',
    frequency: 'Chốt sổ hằng ngày',
    status: 'Đang sử dụng',
  },
]
