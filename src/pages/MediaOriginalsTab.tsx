import './MediaOriginalsTab.css'
import { useState } from 'react'
import { App as AntdApp, Button, Input, Select, Tag, Typography } from 'antd'
import {
  CheckOutlined,
  LinkOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import walkingTemplateImage from '../assets/media-template-walking.png'
import hangerTemplateImage from '../assets/media-template-hanger.png'
import jacketTemplateImage from '../assets/media-template-jacket.png'
import standingTemplateImage from '../assets/media-template-standing.png'
import type { SavedRenderedImage } from '../services/renderedMedia'

const { Text } = Typography

export interface FashionProduct {
  key: string
  productId?: string
  shopName?: string
  name: string
  image: string
  price: number
  oldPrice: number
  commission: number
  xtra: number
  discount: number
  platform: string
  rating: number
  renders: number
  posted: number
  unposted: number
}

export const initialFashionProducts: FashionProduct[] = [
  {
    key: 'fashion-1',
    name: 'Áo khoác cổ bẻ dáng ngắn',
    image: jacketTemplateImage,
    price: 489000,
    oldPrice: 829000,
    commission: 12,
    xtra: 24,
    discount: 41,
    platform: 'Shopee Mall',
    rating: 4.9,
    renders: 24,
    posted: 6,
    unposted: 17,
  },
  {
    key: 'fashion-2',
    name: 'Áo khoác gió nam chống nắng',
    image: hangerTemplateImage,
    price: 329000,
    oldPrice: 549000,
    commission: 10,
    xtra: 18,
    discount: 40,
    platform: 'Shopee Mall',
    rating: 4.8,
    renders: 18,
    posted: 4,
    unposted: 12,
  },
  {
    key: 'fashion-3',
    name: 'Áo len nam form rộng cổ tròn',
    image: standingTemplateImage,
    price: 399000,
    oldPrice: 699000,
    commission: 11,
    xtra: 16,
    discount: 43,
    platform: 'Shop Yêu thích',
    rating: 4.9,
    renders: 15,
    posted: 3,
    unposted: 11,
  },
  {
    key: 'fashion-4',
    name: 'Áo dệt kim nam mặc hằng ngày',
    image: walkingTemplateImage,
    price: 359000,
    oldPrice: 599000,
    commission: 9,
    xtra: 15,
    discount: 40,
    platform: 'Shop Yêu thích',
    rating: 4.7,
    renders: 12,
    posted: 2,
    unposted: 9,
  },
]

interface RenderTemplate {
  key: string
  category: 'sale' | 'review' | 'style'
  name: string
  subtitle: string
  badge: string
  ratio: string
  color: string
  accent: string
  status: string
  statusType: 'posted' | 'pending'
  resolution: string
  size: string
  edited: string
  ctr: string
  uses: number
  channels: string[]
  image?: string
  saved?: boolean
}

const renderTemplates: RenderTemplate[] = [
  {
    key: 'price-frame',
    category: 'sale',
    name: 'Khung giá sốc đỏ',
    subtitle: 'bản 3',
    badge: '-41%',
    ratio: '4:5',
    color: '#f9d1c7',
    accent: '#d52e2b',
    status: 'Đã đăng',
    statusType: 'posted',
    resolution: '1080×1350',
    size: '2,4 MB',
    edited: '26/11/2026',
    ctr: '3,8%',
    uses: 31,
    channels: ['Instagram Ảnh', 'Threads Bài', 'Facebook Bài'],
  },
  {
    key: 'flash-sale',
    category: 'sale',
    name: 'Flash Sale viền vàng',
    subtitle: '',
    badge: 'FLASH',
    ratio: '1:1',
    color: '#fff1cb',
    accent: '#e9ae00',
    status: 'Đã đăng',
    statusType: 'posted',
    resolution: '1200×1200',
    size: '1,9 MB',
    edited: '25/11/2026',
    ctr: '4,1%',
    uses: 27,
    channels: ['Instagram Ảnh', 'Facebook Bài'],
  },
  {
    key: 'five-star',
    category: 'review',
    name: 'Review 5 sao',
    subtitle: '',
    badge: '5★',
    ratio: '4:5',
    color: '#dcecff',
    accent: '#3479ba',
    status: 'Chưa đăng',
    statusType: 'pending',
    resolution: '1080×1350',
    size: '2,1 MB',
    edited: '27/11/2026',
    ctr: '—',
    uses: 12,
    channels: ['Instagram Ảnh', 'Threads Bài'],
  },
  {
    key: 'combo-gift',
    category: 'sale',
    name: 'Combo quà tặng',
    subtitle: '',
    badge: 'COMBO',
    ratio: '1:1',
    color: '#f7d8e6',
    accent: '#c62968',
    status: 'Cần xử lý',
    statusType: 'pending',
    resolution: '1200×1200',
    size: '1,8 MB',
    edited: '20/11/2026',
    ctr: '3,4%',
    uses: 9,
    channels: ['Instagram Ảnh', 'Facebook Bài'],
  },
  {
    key: 'minimal',
    category: 'style',
    name: 'Phối đồ tối giản',
    subtitle: '',
    badge: 'LOOK',
    ratio: '4:5',
    color: '#eee8d7',
    accent: '#8e8063',
    status: 'Chưa đăng',
    statusType: 'pending',
    resolution: '1080×1350',
    size: '2,2 MB',
    edited: '21/11/2026',
    ctr: '—',
    uses: 7,
    channels: ['Instagram Ảnh'],
  },
  {
    key: 'quote',
    category: 'style',
    name: 'Quote ngắn nền màu',
    subtitle: '',
    badge: 'CÓ GÌ',
    ratio: '9:16',
    color: '#e4dcff',
    accent: '#7148d6',
    status: 'Đã đăng',
    statusType: 'posted',
    resolution: '1080×1920',
    size: '2,6 MB',
    edited: '23/11/2026',
    ctr: '2,1%',
    uses: 6,
    channels: ['TikTok Story', 'Instagram Story'],
  },
]

const formatCurrency = (value: number) =>
  `${value.toLocaleString('vi-VN')}₫`

interface MediaOriginalsTabProps {
  products: FashionProduct[]
  savedRenderImages: SavedRenderedImage[]
}

export function MediaOriginalsTab({ products, savedRenderImages }: MediaOriginalsTabProps) {
  const { message } = AntdApp.useApp()
  const [selectedProductKey, setSelectedProductKey] = useState(products[0]?.key ?? '')
  const [selectedTemplateKey, setSelectedTemplateKey] = useState(
    savedRenderImages[0] ? `saved-${savedRenderImages[0].id}` : 'price-frame',
  )
  const [search, setSearch] = useState('')
  const [productSort, setProductSort] = useState('recent')
  const [productLabel, setProductLabel] = useState('all')
  const [templateCategory, setTemplateCategory] = useState('all')
  const [templateRatio, setTemplateRatio] = useState('all')
  const [templateSort, setTemplateSort] = useState('recent')
  const [templateStatus, setTemplateStatus] = useState('all')
  const [templateView, setTemplateView] = useState<'grid' | 'list'>('grid')
  const selectedProduct =
    products.find((product) => product.key === selectedProductKey) ?? products[0]
  const filteredProducts = products
    .filter((product) =>
      product.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
    )
    .filter(() => productLabel === 'all' || productLabel === 'fashion')
    .sort((left, right) =>
      productSort === 'name'
        ? left.name.localeCompare(right.name)
        : right.renders - left.renders,
    )
  const productRenderTemplates: RenderTemplate[] = savedRenderImages
    .filter(
      (image) =>
        image.productId === selectedProduct?.productId &&
        image.productName === selectedProduct.name,
    )
    .map((image) => ({
      key: `saved-${image.id}`,
      category: 'style',
      name: image.productName,
      subtitle: 'Ảnh AI',
      badge: 'AI',
      ratio: image.ratio,
      color: '#f0f3f8',
      accent: '#e94f17',
      status: 'Chưa đăng',
      statusType: 'pending',
      resolution: '1080×1350',
      size: '—',
      edited: new Date(image.createdAt).toLocaleDateString('vi-VN'),
      ctr: '—',
      uses: 0,
      channels: [],
      image: image.image,
      saved: true,
    }))
  const filteredTemplates = [...productRenderTemplates, ...renderTemplates]
    .filter((template) =>
      (templateCategory === 'all' || template.category === templateCategory) &&
      (templateRatio === 'all' || template.ratio === templateRatio) &&
      (templateStatus === 'all' ||
        (templateStatus === 'posted' && template.statusType === 'posted') ||
        (templateStatus === 'pending' &&
          template.statusType === 'pending' &&
          template.status !== 'Cần xử lý') ||
        (templateStatus === 'needs-action' && template.status === 'Cần xử lý')),
    )
    .sort((left, right) => {
      if (templateSort === 'uses') return right.uses - left.uses
      if (left.saved !== right.saved) return left.saved ? -1 : 1
      return right.edited.localeCompare(left.edited)
    })
  const selectedTemplate =
    filteredTemplates.find((template) => template.key === selectedTemplateKey) ??
    filteredTemplates[0] ??
    null

  return (
    <div className="media-originals-page">
      <section className="media-original-stats" aria-label="Thống kê media gốc">
        <article>
          <Text>SẢN PHẨM CÓ ẢNH</Text>
          <strong>{(148 + products.filter((product) => product.productId).length).toLocaleString('vi-VN')}</strong>
          <small>Thời trang 92 · Chưa quay 56</small>
        </article>
        <article>
          <Text>ẢNH ĐÃ RENDER</Text>
          <strong>{(1286 + savedRenderImages.length).toLocaleString('vi-VN')}</strong>
          <small>
            {savedRenderImages.length
              ? `${savedRenderImages.length} ảnh mới được lưu`
              : 'Đang dùng: 331 ảnh'}
          </small>
        </article>
        <article><Text>CHƯA ĐĂNG</Text><strong>412</strong><small>Sẵn sàng tạo bài</small></article>
        <article><Text>GIÁ ĐÃ ĐỔI</Text><strong className="warning">17</strong><small>Ảnh có thể lỗi thời</small></article>
        <article><Text>DUNG LƯỢNG</Text><strong>12,6 GB</strong><small>Trên 50 GB</small></article>
      </section>

      <section className="media-originals-layout" aria-label="Media gốc và mẫu render">
        <aside className="media-product-sidebar">
          <strong className="media-original-section-title">
            SẢN PHẨM ({148 + products.filter((product) => product.productId).length})
          </strong>
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            prefix={<SearchOutlined />}
            placeholder="Tìm tên, mã SP, Sub_ID..."
            allowClear
          />
          <Select
            aria-label="Lọc nhãn sản phẩm"
            value={productLabel}
            onChange={setProductLabel}
            options={[
              { value: 'all', label: 'Nhãn: Tất cả' },
              { value: 'fashion', label: 'Thời trang' },
            ]}
          />
          <Select
            aria-label="Sắp xếp sản phẩm"
            value={productSort}
            onChange={setProductSort}
            options={[
              { value: 'recent', label: 'Sắp xếp: Mới render' },
              { value: 'name', label: 'Tên sản phẩm' },
            ]}
          />
          <div className="media-product-list">
            {filteredProducts.map((product) => (
              <button
                type="button"
                key={product.key}
                className={`media-product-row ${selectedProduct?.key === product.key ? 'active' : ''}`}
                onClick={() => setSelectedProductKey(product.key)}
              >
                <img src={product.image} alt="" />
                <span>
                  <strong>{product.name}</strong>
                  <small>
                    {product.rating > 0 ? `${product.rating}★ · ` : ''}
                    {product.renders} ảnh · {product.posted} đã đăng
                  </small>
                </span>
              </button>
            ))}
            {!filteredProducts.length && (
              <div className="media-original-empty">Không tìm thấy sản phẩm.</div>
            )}
          </div>
          <Button type="link" block onClick={() => message.info('Đang tải thêm sản phẩm thời trang')}>
            Xem thêm sản phẩm
          </Button>
        </aside>

        {selectedProduct ? (
          <div className="media-product-workspace">
            <section className="media-product-summary">
              <img src={selectedProduct.image} alt={selectedProduct.name} />
              <div className="media-product-summary-info">
                <strong>{selectedProduct.name}</strong>
                <Text>
                  {selectedProduct.price.toLocaleString('vi-VN')}₫ · Hoa hồng {selectedProduct.commission}%
                  {selectedProduct.xtra ? ` (+${selectedProduct.xtra}% Xtra)` : ''}
                  {' · '}{selectedProduct.platform} · {
                    selectedProduct.productId
                      ? `Mã SP: ${selectedProduct.productId}`
                      : `Sub_ID: fashion-${selectedProduct.key.slice(-1)}`
                  }
                </Text>
                <Tag color="red">{selectedProduct.shopName || selectedProduct.platform}</Tag>
              </div>
              <div className="media-product-summary-actions">
                <Button icon={<LinkOutlined />} onClick={() => message.info('Đang lấy link sản phẩm')}>
                  Lấy link
                </Button>
                <Button type="primary" onClick={() => message.success('Đã thêm vào hàng đợi render')}>
                  Render thêm ảnh
                </Button>
              </div>
              <div className="media-product-metrics">
                <div><span>Ảnh đã render</span><strong>{selectedProduct.renders}</strong></div>
                <div><span>Đã đăng</span><strong>{selectedProduct.posted}</strong></div>
                <div><span>Chưa đăng</span><strong>{selectedProduct.unposted}</strong></div>
                <div><span>Mẫu đã dùng</span><strong>5</strong></div>
                <div><span>Đơn đã ra</span><strong>11</strong></div>
              </div>
            </section>

            <section className="media-template-browser" aria-label="Mẫu render cho sản phẩm">
              <div className="media-template-toolbar">
                <Select
                  aria-label="Lọc loại mẫu"
                  value={templateCategory}
                  onChange={setTemplateCategory}
                  options={[
                    { value: 'all', label: 'Mẫu: Tất cả' },
                    { value: 'sale', label: 'Khuyến mãi' },
                    { value: 'review', label: 'Đánh giá' },
                    { value: 'style', label: 'Phối đồ' },
                  ]}
                />
                <Select
                  aria-label="Lọc tỷ lệ mẫu"
                  value={templateRatio}
                  onChange={setTemplateRatio}
                  options={[
                    { value: 'all', label: 'Tỷ lệ: Tất cả' },
                    { value: '4:5', label: '4:5' },
                    { value: '1:1', label: '1:1' },
                    { value: '9:16', label: '9:16' },
                  ]}
                />
                <Select
                  aria-label="Sắp xếp mẫu render"
                  value={templateSort}
                  onChange={setTemplateSort}
                  options={[
                    { value: 'recent', label: 'Sắp xếp: Mới nhất' },
                    { value: 'uses', label: 'Dùng nhiều nhất' },
                  ]}
                />
                <div className="media-template-view-toggle" role="group" aria-label="Kiểu hiển thị">
                  <button
                    type="button"
                    className={templateView === 'grid' ? 'active' : ''}
                    onClick={() => setTemplateView('grid')}
                  >
                    Lưới
                  </button>
                  <button
                    type="button"
                    className={templateView === 'list' ? 'active' : ''}
                    onClick={() => setTemplateView('list')}
                  >
                    Danh sách
                  </button>
                </div>
              </div>
              <nav className="media-template-status-filters" aria-label="Trạng thái mẫu render">
                {([
                  ['all', `Tất cả (${renderTemplates.length + productRenderTemplates.length})`],
                  [
                    'pending',
                    `Chưa đăng (${
                      renderTemplates.filter(
                        (template) =>
                          template.statusType === 'pending' && template.status !== 'Cần xử lý',
                      ).length + productRenderTemplates.length
                    })`,
                  ],
                  ['posted', 'Đã đăng (6)'],
                  ['needs-action', 'Cần xử lý (1)'],
                ] as const).map(([key, label]) => (
                  <button
                    type="button"
                    key={key}
                    className={templateStatus === key ? 'active' : ''}
                    onClick={() => setTemplateStatus(key)}
                  >
                    {label}
                  </button>
                ))}
              </nav>
              <div className={`media-template-grid ${templateView === 'list' ? 'list-view' : ''}`}>
                {filteredTemplates.map((template) => (
                  <button
                    type="button"
                    key={template.key}
                    className={`media-render-card ${selectedTemplate.key === template.key ? 'active' : ''}`}
                    onClick={() => setSelectedTemplateKey(template.key)}
                  >
                    <span className="media-render-art" style={{ backgroundColor: template.color }}>
                      {template.image ? (
                        <img className="media-render-output" src={template.image} alt={template.name} />
                      ) : (
                        <>
                          <span className="media-render-badge" style={{ backgroundColor: template.accent }}>
                            {template.badge}
                          </span>
                          <span className="media-render-sun" />
                          <span className="media-render-strip" style={{ backgroundColor: template.accent }} />
                        </>
                      )}
                    </span>
                    <span className="media-render-info">
                      <strong>{template.name}</strong>
                      <span><Tag>{template.ratio}</Tag><Tag color={template.statusType === 'posted' ? 'green' : 'orange'}>{template.status}</Tag></span>
                      <small>Render {template.edited.slice(0, 5)} · {template.resolution}</small>
                      <small>{template.uses ? `Đã đăng ${template.uses} lần · CTR ${template.ctr}` : 'Chưa đăng'}</small>
                    </span>
                  </button>
                ))}
                {!filteredTemplates.length && (
                  <div className="media-original-empty">Không có mẫu phù hợp.</div>
                )}
              </div>
            </section>
          </div>
        ) : (
          <div className="media-original-empty">Chưa có sản phẩm phù hợp.</div>
        )}

        {selectedProduct && selectedTemplate && (
          <aside className="media-render-detail">
            <div className="media-render-detail-art" style={{ backgroundColor: selectedTemplate.color }}>
              {selectedTemplate.image ? (
                <img
                  className="media-render-output"
                  src={selectedTemplate.image}
                  alt={selectedTemplate.name}
                />
              ) : (
                <>
                  <span className="media-render-badge" style={{ backgroundColor: selectedTemplate.accent }}>
                    {selectedTemplate.badge}
                  </span>
                  <span className="media-render-sun" />
                  <span className="media-render-strip" style={{ backgroundColor: selectedTemplate.accent }} />
                </>
              )}
            </div>
            <strong>{selectedTemplate.name} · {selectedTemplate.subtitle || 'mẫu chuẩn'}</strong>
            <Text>{selectedTemplate.status} · Dùng: {selectedTemplate.uses} lần</Text>
            <div className="media-render-meta">
              <div><span>Kích thước</span><strong>{selectedTemplate.resolution}</strong></div>
              <div><span>Tỷ lệ</span><strong>{selectedTemplate.ratio}</strong></div>
              <div><span>Dung lượng</span><strong>{selectedTemplate.size}</strong></div>
              <div><span>Ngày render</span><strong>{selectedTemplate.edited}</strong></div>
            </div>
            <div className="media-render-product">
              <strong>Đã lưu dữ liệu mẫu với sản phẩm</strong>
              <span>Giá bán {formatCurrency(selectedProduct.price)} · Giá gốc {formatCurrency(selectedProduct.oldPrice)} · Giảm {selectedProduct.discount}%</span>
              <span>Shop: {selectedProduct.platform} · Hoa hồng {selectedProduct.commission}% + Xtra {selectedProduct.xtra}%</span>
            </div>
            <div className="media-render-channel-list">
              <strong>KIỂM TRA TƯƠNG THÍCH</strong>
              {selectedTemplate.channels.map((channel) => (
                <span key={channel}><CheckOutlined /> {channel}</span>
              ))}
            </div>
            <div className="media-render-history">
              <strong>LỊCH SỬ SỬ DỤNG</strong>
              <span>28/11 07:15 · Instagram · {selectedProduct.name}</span>
              <span>27/11 19:30 · Threads · {selectedProduct.name}</span>
              <span>26/11 10:05 · Facebook · {selectedProduct.name}</span>
              <b>Tổng: 1.204 lượt click · 5 đơn</b>
            </div>
            <Button type="primary" block onClick={() => message.success(`Đã chọn “${selectedTemplate.name}” cho ${selectedProduct.name}`)}>
              Tạo bài đăng
            </Button>
            <Button block onClick={() => message.success('Đã thêm vào hàng đợi render')}>
              Render lại với mẫu khác
            </Button>
            <Button block onClick={() => message.success('Đã tải mẫu xuống')}>
              Tải về
            </Button>
            <Button danger type="text" block onClick={() => message.warning('Chọn một ảnh render trước khi xóa')}>
              Xóa ảnh
            </Button>
          </aside>
        )}
      </section>
    </div>
  )
}
