import './MediaLibraryPage.css'
import { useEffect, useMemo, useState } from 'react'
import {
  App as AntdApp,
  Button,
  Drawer,
  Input,
  Modal,
  Select,
  Tag,
  Typography,
} from 'antd'
import {
  EditOutlined,
  EyeOutlined,
  SearchOutlined,
  StarFilled,
  StarOutlined,
} from '@ant-design/icons'
import walkingTemplateImage from '../assets/media-template-walking.png'
import hangerTemplateImage from '../assets/media-template-hanger.png'
import jacketTemplateImage from '../assets/media-template-jacket.png'
import standingTemplateImage from '../assets/media-template-standing.png'
import {
  MediaOriginalsTab,
  initialFashionProducts,
} from './MediaOriginalsTab'
import type { FashionProduct } from './MediaOriginalsTab'
import { getSavedRenderedImages } from '../services/renderedMedia'
import type { SavedRenderedImage } from '../services/renderedMedia'

const { Text, Title } = Typography

type MediaTab = 'originals' | 'templates'
type MediaFilter = 'all' | 'mine' | 'favorites' | 'high-performing'
type MediaKind = 'video' | 'image'

interface MediaItem {
  key: string
  name: string
  channel: string
  ratio: string
  kind: MediaKind
  source: string
  uses: number
  ctr: number
  views: number
  comments: number
  conversionDays: number
  owner: 'system' | 'mine'
  favorite: boolean
  image: string
}

const initialMedia: MediaItem[] = [
  {
    key: 'street-look',
    name: 'Mẫu chụp dưới đường',
    channel: 'Threads',
    ratio: '4:5',
    kind: 'image',
    source: 'Của bạn',
    uses: 412,
    ctr: 3.8,
    views: 13000,
    comments: 12,
    conversionDays: 37,
    owner: 'mine',
    favorite: true,
    image: jacketTemplateImage,
  },
  {
    key: 'hanging-coat',
    name: 'Mẫu treo áo',
    channel: 'Instagram',
    ratio: '1:1',
    kind: 'image',
    source: 'Của bạn',
    uses: 268,
    ctr: 4.1,
    views: 9800,
    comments: 24,
    conversionDays: 28,
    owner: 'mine',
    favorite: true,
    image: hangerTemplateImage,
  },
  {
    key: 'city-walk',
    name: 'Mẫu đi ngoài đường',
    channel: 'Facebook',
    ratio: '4:5',
    kind: 'video',
    source: 'Hệ thống',
    uses: 190,
    ctr: 3.2,
    views: 7600,
    comments: 8,
    conversionDays: 19,
    owner: 'system',
    favorite: true,
    image: walkingTemplateImage,
  },
  {
    key: 'mirror-shot',
    name: 'Mẫu chụp trước gương',
    channel: 'TikTok',
    ratio: '1:1',
    kind: 'video',
    source: 'Hệ thống',
    uses: 96,
    ctr: 2.9,
    views: 5200,
    comments: 17,
    conversionDays: 12,
    owner: 'system',
    favorite: true,
    image: standingTemplateImage,
  },
]

const formatCount = (value: number) => value.toLocaleString('vi-VN')

export function MediaLibraryPage() {
  const { message } = AntdApp.useApp()
  const [mediaTab, setMediaTab] = useState<MediaTab>(() =>
    new URLSearchParams(window.location.search).get('tab') === 'originals'
      ? 'originals'
      : 'templates',
  )
  const [mediaItems, setMediaItems] = useState(initialMedia)
  const [fashionProducts, setFashionProducts] = useState(initialFashionProducts)
  const [savedRenderState] = useState<{
    images: SavedRenderedImage[]
    error: string | null
  }>(() => {
    try {
      return { images: getSavedRenderedImages(), error: null }
    } catch (error) {
      return {
        images: [],
        error: error instanceof Error
          ? `Không thể tải ảnh đã render: ${error.message}`
          : 'Không thể tải ảnh đã render.',
      }
    }
  })
  const [activeFilter, setActiveFilter] = useState<MediaFilter>('all')
  const [search, setSearch] = useState('')
  const [kindFilter, setKindFilter] = useState('all')
  const [ratioFilter, setRatioFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [sortBy, setSortBy] = useState('uses')
  const [selectedKey, setSelectedKey] = useState('street-look')
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [newMediaName, setNewMediaName] = useState('')
  const sourceItems = mediaItems
  const savedRenderImages = savedRenderState.images

  useEffect(() => {
    if (savedRenderState.error) message.error(savedRenderState.error)
  }, [message, savedRenderState.error])

  const renderedProducts = useMemo(() => {
    const products = new Map<string, FashionProduct>()
    for (const renderedImage of savedRenderImages) {
      const key = `rendered-${encodeURIComponent(renderedImage.productId)}-${encodeURIComponent(
        renderedImage.productName,
      )}`
      const existing = products.get(key)
      if (existing) {
        existing.renders += 1
        existing.unposted += 1
        continue
      }

      products.set(key, {
        key,
        productId: renderedImage.productId,
        shopName: renderedImage.shopName,
        name: renderedImage.productName,
        image: renderedImage.productImage || renderedImage.image,
        price: renderedImage.price,
        oldPrice: renderedImage.price,
        commission: renderedImage.commissionRate,
        xtra: 0,
        discount: 0,
        platform: renderedImage.shopName || 'Shopee',
        rating: 0,
        renders: 1,
        posted: 0,
        unposted: 1,
      })
    }
    return [...products.values()]
  }, [savedRenderImages])
  const productsWithRenderedImages = useMemo(
    () => [...renderedProducts, ...fashionProducts],
    [fashionProducts, renderedProducts],
  )

  const visibleItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return sourceItems
      .filter((item) => {
        const matchesSearch =
          !query ||
          `${item.name} ${item.channel} ${item.source}`
            .toLocaleLowerCase()
            .includes(query)
        const matchesFilter =
          activeFilter === 'all' ||
          (activeFilter === 'mine' && item.owner === 'mine') ||
          (activeFilter === 'favorites' && item.favorite) ||
          (activeFilter === 'high-performing' && item.ctr > 3.5)
        return (
          matchesSearch &&
          matchesFilter &&
          (kindFilter === 'all' || item.kind === kindFilter) &&
          (ratioFilter === 'all' || item.ratio === ratioFilter) &&
          (sourceFilter === 'all' || item.source === sourceFilter)
        )
      })
      .sort((left, right) =>
        sortBy === 'ctr'
          ? right.ctr - left.ctr
          : right.uses - left.uses,
      )
  }, [activeFilter, kindFilter, ratioFilter, search, sortBy, sourceFilter, sourceItems])

  const detailItem = sourceItems.find((item) => item.key === selectedKey) ?? null
  const mostUsedItem = sourceItems.reduce(
    (mostUsed, item) => item.uses > mostUsed.uses ? item : mostUsed,
    sourceItems[0],
  )

  const addMediaItem = () => {
    const name = newMediaName.trim()
    if (!name) {
      message.warning(
        mediaTab === 'templates' ? 'Vui lòng nhập tên mẫu' : 'Vui lòng nhập tên sản phẩm',
      )
      return
    }

    const itemKey = `media-${Date.now()}`
    if (mediaTab === 'templates') {
      const newItem: MediaItem = {
        ...initialMedia[0],
        key: itemKey,
        name,
        source: 'Của bạn',
        uses: 0,
        ctr: 0,
        views: 0,
        comments: 0,
        conversionDays: 0,
        owner: 'mine',
        favorite: false,
      }
      setMediaItems((current) => [newItem, ...current])
    } else {
      const newProduct: FashionProduct = {
        ...initialFashionProducts[0],
        key: `fashion-${Date.now()}`,
        name,
        image: jacketTemplateImage,
        renders: 0,
        posted: 0,
        unposted: 0,
      }
      setFashionProducts((current) => [newProduct, ...current])
    }
    if (mediaTab === 'templates') {
      setSelectedKey(itemKey)
      setIsDetailOpen(true)
    }
    setActiveFilter('all')
    setSearch('')
    setIsAddModalOpen(false)
    setNewMediaName('')
    message.success(
      mediaTab === 'templates'
        ? 'Đã thêm mẫu mới vào thư viện'
        : 'Đã thêm media vào thư viện',
    )
  }

  const toggleFavorite = (item: MediaItem) => {
    setMediaItems((current) =>
      current.map((media) =>
        media.key === item.key ? { ...media, favorite: !media.favorite } : media,
      ),
    )
  }

  const filterOptions: { key: MediaFilter; label: string }[] = [
    {
      key: 'all',
      label: `Tất cả (${sourceItems.length})`,
    },
    {
      key: 'mine',
      label: 'Của bạn (8)',
    },
    {
      key: 'favorites',
      label: 'Yêu thích (4)',
    },
    { key: 'high-performing', label: 'Hiệu quả cao (CTR > 3,5%)' },
  ]

  return (
    <main className="media-library-page">
      <header className="media-library-header">
        <div className="media-library-tabs" role="tablist" aria-label="Loại media">
          <button
            type="button"
            className={mediaTab === 'originals' ? 'active' : ''}
            role="tab"
            aria-selected={mediaTab === 'originals'}
            onClick={() => {
              setMediaTab('originals')
              setIsDetailOpen(false)
            }}
          >
            Media gốc <span>{(1286 + savedRenderImages.length).toLocaleString('vi-VN')}</span>
          </button>
          <button
            type="button"
            className={mediaTab === 'templates' ? 'active' : ''}
            role="tab"
            aria-selected={mediaTab === 'templates'}
            onClick={() => {
              setMediaTab('templates')
              setIsDetailOpen(false)
            }}
          >
            Mẫu render <span>24</span>
          </button>
          <Button type="primary" onClick={() => setIsAddModalOpen(true)}>
            {mediaTab === 'templates' ? 'Thêm mẫu render' : 'Thêm media gốc'}
          </Button>
        </div>
      </header>

      {mediaTab === 'originals' ? (
        <MediaOriginalsTab
          key={savedRenderImages[0]?.id ?? 'no-saved-images'}
          products={productsWithRenderedImages}
          savedRenderImages={savedRenderImages}
        />
      ) : (
        <>
      <section className="media-library-stats" aria-label="Thống kê thư viện media">
        <article>
          <Text>{mediaTab === 'templates' ? 'TỔNG MẪU' : 'MEDIA GỐC'}</Text>
          <strong>{mediaTab === 'templates' ? formatCount(mediaItems.length) : '1.286'}</strong>
          <small>Hệ thống 16 · Của bạn 8</small>
        </article>
        <article>
          <Text>DÙNG NHIỀU NHẤT</Text>
          <strong className="media-stat-text">
            {mediaTab === 'templates' ? 'Mẫu chụp trước gương' : mostUsedItem?.name}
          </strong>
          <small>
            {mediaTab === 'templates'
              ? '412 lượt dùng'
              : `${formatCount(mostUsedItem?.uses ?? 0)} lượt dùng`}
          </small>
        </article>
        <article>
          <Text>ẢNH RENDER HÔM NAY</Text>
          <strong>186</strong>
          <small>Từ 9 mẫu khác nhau</small>
        </article>
        <article>
          <Text>HIỆU QUẢ NHẤT</Text>
          <strong className="media-stat-highlight">4,1%</strong>
          <small>Flash Sale viền vàng (CTR)</small>
        </article>
      </section>

      <section className="media-library-toolbar" aria-label="Tìm và lọc mẫu">
        <div className="media-library-filters">
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            prefix={<SearchOutlined />}
            placeholder="Tìm tên mẫu, kiểu mẫu..."
            allowClear
          />
          <Select
            aria-label="Lọc loại media"
            value={kindFilter}
            onChange={setKindFilter}
            options={[
              { value: 'all', label: 'Kiểu: Tất cả' },
              { value: 'image', label: 'Ảnh' },
              { value: 'video', label: 'Video' },
            ]}
          />
          <Select
            aria-label="Lọc tỷ lệ khung hình"
            value={ratioFilter}
            onChange={setRatioFilter}
            options={[
              { value: 'all', label: 'Tỷ lệ: Tất cả' },
              { value: '1:1', label: '1:1' },
              { value: '4:5', label: '4:5' },
              { value: '9:16', label: '9:16' },
            ]}
          />
          <Select
            aria-label="Lọc nguồn media"
            value={sourceFilter}
            onChange={setSourceFilter}
            options={[
              { value: 'all', label: 'Nguồn: Tất cả' },
              { value: 'Của bạn', label: 'Của bạn' },
              { value: 'Hệ thống', label: 'Hệ thống' },
            ]}
          />
          <Select
            aria-label="Sắp xếp media"
            value={sortBy}
            onChange={setSortBy}
            options={[
              { value: 'uses', label: 'Sắp xếp: Dùng nhiều' },
              { value: 'ctr', label: 'CTR cao nhất' },
            ]}
          />
        </div>
        <nav className="media-library-quick-filters" aria-label="Bộ lọc nhanh">
          {filterOptions.map((option) => (
            <button
              key={option.key}
              type="button"
              className={activeFilter === option.key ? 'active' : ''}
              onClick={() => setActiveFilter(option.key)}
            >
              {option.label}
            </button>
          ))}
        </nav>
      </section>

      <section className="media-library-content" aria-label="Thư viện mẫu">
        <div className="media-library-grid">
          {visibleItems.map((item) => (
            <button
              type="button"
              key={item.key}
              className={`media-library-card ${isDetailOpen && selectedKey === item.key ? 'selected' : ''}`}
              onClick={() => {
                setSelectedKey(item.key)
                setIsDetailOpen(true)
              }}
            >
              <img className="media-image" src={item.image} alt={item.name} />
              <span className="media-card-copy">
                <strong>{item.name}</strong>
                <span className="media-card-tags">
                  <Tag bordered={false}>{item.channel}</Tag>
                  <Tag bordered={false}>{item.ratio}</Tag>
                </span>
                <small>Đã dùng {formatCount(item.uses)} lần · CTR {String(item.ctr).replace('.', ',')}%</small>
              </span>
            </button>
          ))}
          {!visibleItems.length && (
            <div className="media-library-empty">Không tìm thấy mẫu phù hợp.</div>
          )}
        </div>
      </section>

      <Drawer
        open={isDetailOpen && detailItem !== null}
        onClose={() => setIsDetailOpen(false)}
        title={mediaTab === 'templates' ? 'Chi tiết mẫu' : 'Chi tiết media'}
        width={380}
        className="media-library-drawer"
        destroyOnHidden
      >
        {detailItem && (
          <div className="media-library-detail">
            <img className="media-image media-image-detail" src={detailItem.image} alt={detailItem.name} />
            <div className="media-detail-heading">
              <div>
                <strong>{detailItem.name}</strong>
                <Text>
                  {mediaTab === 'templates'
                    ? detailItem.owner === 'system' ? 'Mẫu hệ thống' : 'Mẫu của bạn'
                    : 'Media gốc'}
                  {' · '}{detailItem.ratio} · Dùng: {formatCount(detailItem.uses)} lần
                </Text>
              </div>
              <Button
                type="text"
                aria-label={detailItem.favorite ? 'Bỏ yêu thích' : 'Thêm yêu thích'}
                icon={detailItem.favorite ? <StarFilled /> : <StarOutlined />}
                onClick={() => toggleFavorite(detailItem)}
              />
            </div>
            <div className="media-detail-metrics">
              <div><span>Lượt xem trên {detailItem.channel}</span><strong>{formatCount(detailItem.views)}</strong></div>
              <div><span>Lượt bình luận</span><strong>{formatCount(detailItem.comments)}</strong></div>
              <div><span>Chuyển đổi</span><strong>{detailItem.conversionDays} đơn</strong></div>
              <div><span>CTR</span><strong>{String(detailItem.ctr).replace('.', ',')}%</strong></div>
            </div>
            <Button
              type="primary"
              block
              icon={<EyeOutlined />}
              onClick={() =>
                message.success(
                  mediaTab === 'templates'
                    ? `Đã chọn mẫu “${detailItem.name}” để sử dụng`
                    : `Đã chọn media “${detailItem.name}” để render`,
                )
              }
            >
              {mediaTab === 'templates' ? 'Sử dụng mẫu' : 'Dùng để render'}
            </Button>
            <Button
              block
              icon={<EditOutlined />}
              onClick={() => message.info(`Đang mở chỉnh sửa “${detailItem.name}”`)}
            >
              {mediaTab === 'templates' ? 'Sửa mẫu' : 'Sửa media'}
            </Button>
          </div>
        )}
      </Drawer>
        </>
      )}

      <Modal
        title={mediaTab === 'templates' ? 'Thêm mẫu render' : 'Thêm media gốc'}
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        onOk={addMediaItem}
        okText={mediaTab === 'templates' ? 'Thêm mẫu' : 'Thêm media'}
        cancelText="Hủy"
        destroyOnHidden
      >
        <Input
          value={newMediaName}
          onChange={(event) => setNewMediaName(event.target.value)}
          onPressEnter={addMediaItem}
          placeholder={mediaTab === 'templates' ? 'Nhập tên mẫu' : 'Nhập tên media'}
          autoFocus
        />
      </Modal>
    </main>
  )
}
