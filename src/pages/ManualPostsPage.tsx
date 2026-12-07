import { useEffect, useMemo, useState } from 'react'
import {
  App as AntdApp,
  Avatar,
  Button,
  Card,
  Empty,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  ArrowLeftOutlined,
  CheckOutlined,
  CopyOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  LinkOutlined,
  PlusOutlined,
  SaveOutlined,
  SearchOutlined,
  UploadOutlined,
} from '@ant-design/icons'
import jacketImage from '../assets/media-template-jacket.png'
import hangerImage from '../assets/media-template-hanger.png'
import walkingImage from '../assets/media-template-walking.png'
import standingImage from '../assets/media-template-standing.png'
import { THREADS_MAX_TEXT_LENGTH } from '../services/threadsApi'
import './ManualPostsPage.css'

const { Text, Title } = Typography
const { TextArea } = Input
const STORAGE_KEY = 'vox-manual-posts-v1'

type PostStatus = 'Đã đăng' | 'Lên lịch' | 'Bản nháp'
type PostChannel = 'Outfit Nam' | 'Outfit Nữ' | 'Setup Bàn Làm Việc'

interface ManualPostProduct {
  id: string
  name: string
  image: string
  price: number
  link: string
  commissionRate?: number
}

interface ManualPost {
  id: string
  date: string
  channel: PostChannel
  status: PostStatus
  title: string
  caption: string
  collectionLink: string
  threadsLink: string
  note: string
  products: ManualPostProduct[]
}

type PageView = { mode: 'list' } | { mode: 'edit'; postId: string | null }
type ListFilter = 'Tất cả' | PostChannel

const channels: PostChannel[] = ['Outfit Nam', 'Outfit Nữ', 'Setup Bàn Làm Việc']
const statuses: PostStatus[] = ['Đã đăng', 'Lên lịch', 'Bản nháp']
const channelPrefixes: Record<PostChannel, string> = {
  'Outfit Nam': 'OM',
  'Outfit Nữ': 'ON',
  'Setup Bàn Làm Việc': 'SB',
}

const seedPosts: ManualPost[] = [
  {
    id: 'OM-042', date: '2026-07-12', channel: 'Outfit Nam', status: 'Đã đăng',
    title: 'Phối sơ mi linen trắng + quần tây ống suông đi cafe cuối tuần',
    caption: 'Cuối tuần đi cafe nhẹ nhàng với combo sơ mi linen thoáng mát và quần tây ống suông đứng form. Mặc cả ngày không bị nhăn nhiều mà lên hình vẫn rất gọn.\n\nLink cả set 4 món mình để ở comment bên dưới nha 👇\n#outfitnam #minimalist #menswear',
    collectionLink: 'https://shopee.ee/4Kx9p2a', threadsLink: 'https://threads.net/@outfitnam.daily/post/om042',
    note: '', products: [
      { id: 'p1', name: 'Áo sơ mi linen trắng tay dài', image: hangerImage, price: 320000, link: 'shope.ee/item-1a' },
      { id: 'p2', name: 'Quần tây ống suông xếp ly', image: standingImage, price: 450000, link: 'shope.ee/item-2b' },
      { id: 'p3', name: 'Giày Loafer da lộn màu nâu', image: walkingImage, price: 680000, link: 'shope.ee/item-3c' },
      { id: 'p4', name: 'Túi tote vải canvas đáy phẳng', image: jacketImage, price: 195000, link: 'shope.ee/item-4d' },
    ],
  },
  {
    id: 'SB-024', date: '2026-07-12', channel: 'Setup Bàn Làm Việc', status: 'Lên lịch',
    title: 'Góc làm việc tối giản 1m4 với đèn màn hình và arm kép bàn',
    caption: 'Desk Tour: Bàn 1m4, Arm đôi, Đèn LED, Bàn phím cơ',
    collectionLink: 'https://shope.ee/desk-setup', threadsLink: '', note: '',
    products: [{ id: 'p5', name: 'Đèn màn hình LED', image: standingImage, price: 399000, link: 'shope.ee/item-5e' }],
  },
  {
    id: 'ON-039', date: '2026-07-06', channel: 'Outfit Nữ', status: 'Đã đăng',
    title: 'Set cardigan len mỏng + chân váy chữ A đi học và đi làm',
    caption: 'Hàn Quốc · Cardigan, Chân váy, Giày Mary Jane',
    collectionLink: 'https://shope.ee/women-set', threadsLink: 'https://threads.net/@outfitnam.daily/post/on039', note: '',
    products: [{ id: 'p6', name: 'Cardigan len mỏng', image: jacketImage, price: 289000, link: 'shope.ee/item-6f' }],
  },
  {
    id: 'OM-041', date: '2026-07-06', channel: 'Outfit Nam', status: 'Đã đăng',
    title: 'All-black streetwear: áo hoodie zip boxy + quần cargo túi hộp',
    caption: 'Streetwear · Hoodie zip, Cargo pants, Sneaker',
    collectionLink: 'https://shope.ee/black-fit', threadsLink: '', note: '',
    products: [{ id: 'p7', name: 'Áo hoodie zip boxy', image: jacketImage, price: 399000, link: 'shope.ee/item-7g' }],
  },
  {
    id: 'SB-023', date: '2026-07-05', channel: 'Setup Bàn Làm Việc', status: 'Đã đăng',
    title: 'Combo giá đỡ gọn gàng dưới gầm bàn dưới 500k cho sinh viên',
    caption: 'Cable Management · Khay đi dây, Ổ cắm, Dây rút',
    collectionLink: 'https://shope.ee/desk-cable', threadsLink: '', note: '',
    products: [{ id: 'p8', name: 'Khay đi dây gầm bàn', image: standingImage, price: 250000, link: 'shope.ee/item-8h' }],
  },
  {
    id: 'ON-038', date: '2026-07-04', channel: 'Outfit Nữ', status: 'Đã đăng',
    title: 'Váy hoa nhí vintage phối blazer dáng rộng đi dạo phố',
    caption: 'Vintage · Váy midi, Blazer, Túi kẹp nách, Bốt cổ thấp',
    collectionLink: 'https://shope.ee/vintage-fit', threadsLink: '', note: '',
    products: [{ id: 'p9', name: 'Váy hoa nhí vintage', image: hangerImage, price: 359000, link: 'shope.ee/item-9i' }],
  },
  {
    id: 'OM-040', date: '2026-07-03', channel: 'Outfit Nam', status: 'Đã đăng',
    title: 'Smart casual đi văn phòng: áo polo dệt kim + quần chino be',
    caption: 'Smart Casual · Polo knit, Chino, Thắt lưng da, Đồng hồ',
    collectionLink: 'https://shope.ee/smart-casual', threadsLink: '', note: '',
    products: [{ id: 'p10', name: 'Áo polo dệt kim', image: walkingImage, price: 299000, link: 'shope.ee/item-10j' }],
  },
  {
    id: 'SB-022', date: '2026-07-03', channel: 'Setup Bàn Làm Việc', status: 'Bản nháp',
    title: 'Nâng cấp góc code ban đêm: keycap PBT, pad chuột len và kê tay gỗ',
    caption: 'Mechanical · Keycap, Deskmat len, Kê tay gỗ',
    collectionLink: '', threadsLink: '', note: '',
    products: [{ id: 'p11', name: 'Keycap PBT', image: standingImage, price: 220000, link: '' }],
  },
]

function isPost(value: unknown): value is ManualPost {
  if (!value || typeof value !== 'object') return false
  const post = value as Partial<ManualPost>
  return typeof post.id === 'string'
    && typeof post.date === 'string'
    && channels.includes(post.channel as PostChannel)
    && statuses.includes(post.status as PostStatus)
    && typeof post.title === 'string'
    && typeof post.caption === 'string'
    && typeof post.collectionLink === 'string'
    && typeof post.threadsLink === 'string'
    && typeof post.note === 'string'
    && Array.isArray(post.products)
    && post.products.every((product) => product && typeof product.id === 'string'
      && typeof product.name === 'string' && typeof product.image === 'string'
      && typeof product.price === 'number' && typeof product.link === 'string')
}

function loadPosts(): { posts: ManualPost[]; error: string | null } {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === null) return { posts: seedPosts, error: null }
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed) || !parsed.every(isPost)) {
      return { posts: seedPosts, error: 'Dữ liệu bài đăng đã lưu không đúng định dạng. Đang hiển thị danh sách mẫu.' }
    }
    return {
      posts: parsed.map((post) => ({
        ...post,
        products: post.products.map((product) => ({
          ...product,
          commissionRate: product.commissionRate ?? 0,
        })),
      })),
      error: null,
    }
  } catch (error) {
    return {
      posts: seedPosts,
      error: error instanceof Error ? `Không thể đọc bài đăng đã lưu: ${error.message}` : 'Không thể đọc bài đăng đã lưu.',
    }
  }
}

function todayString() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('vi-VN')
}

function formatCurrency(value: number) {
  return `${Math.round(value).toLocaleString('vi-VN')}đ`
}

function getEstimatedCommission(product: ManualPostProduct) {
  return (product.price * (product.commissionRate ?? 0)) / 100
}

function readProductImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    return Promise.reject(new Error('Vui lòng chọn tệp hình ảnh hợp lệ.'))
  }
  if (file.size > 10 * 1024 * 1024) {
    return Promise.reject(new Error('Ảnh tải lên không được vượt quá 10 MB.'))
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh đã chọn.'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('Tệp ảnh không thể hiển thị.'))
      image.onload = () => {
        const maxDimension = 800
        const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
        const context = canvas.getContext('2d')
        if (!context) {
          reject(new Error('Trình duyệt không thể xử lý ảnh này.'))
          return
        }
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, canvas.width, canvas.height)
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

function emptyPost(id: string): ManualPost {
  return {
    id, date: todayString(), channel: 'Outfit Nam', status: 'Bản nháp',
    title: '', caption: '', collectionLink: '', threadsLink: '', note: '',
    products: [{ id: crypto.randomUUID(), name: '', image: '', price: 250000, link: '', commissionRate: 0 }],
  }
}

function getNextPostId(channel: PostChannel, posts: ManualPost[]) {
  const prefix = channelPrefixes[channel]
  const pattern = new RegExp(`^${prefix}-(\\d+)$`)
  const highestNumber = posts.reduce((highest, post) => {
    const match = post.id.match(pattern)
    return match ? Math.max(highest, Number(match[1])) : highest
  }, 0)
  return `${prefix}-${String(highestNumber + 1).padStart(3, '0')}`
}

function statusColor(status: PostStatus) {
  if (status === 'Đã đăng') return 'success'
  if (status === 'Lên lịch') return 'warning'
  return 'default'
}

function channelColor(channel: PostChannel) {
  if (channel === 'Outfit Nam') return 'geekblue'
  if (channel === 'Outfit Nữ') return 'magenta'
  return 'cyan'
}

function downloadCsv(posts: ManualPost[]) {
  const quote = (value: string) => `"${value.replace(/"/g, '""')}"`
  const rows = [
    ['Mã bài', 'Ngày đăng', 'Kênh', 'Tiêu đề', 'Số món', 'Trạng thái'],
    ...posts.map((post) => [post.id, formatDate(post.date), post.channel, post.title, String(post.products.length), post.status]),
  ]
  const csv = `\uFEFF${rows.map((row) => row.map(quote).join(',')).join('\r\n')}`
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'quan-ly-bai-dang.csv'
  anchor.click()
  URL.revokeObjectURL(url)
}

export function ManualPostsPage() {
  const { message } = AntdApp.useApp()
  const [initialState] = useState(loadPosts)
  const [posts, setPosts] = useState(initialState.posts)
  const [view, setView] = useState<PageView>({ mode: 'list' })
  const [draft, setDraft] = useState<ManualPost | null>(null)
  const [filter, setFilter] = useState<ListFilter>('Tất cả')
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [uploadingProductId, setUploadingProductId] = useState<string | null>(null)
  const [previewImage, setPreviewImage] = useState<{ src: string; title: string } | null>(null)

  useEffect(() => {
    if (initialState.error) message.error(initialState.error)
  }, [initialState.error, message])

  const persistPosts = (nextPosts: ManualPost[]) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPosts))
      setPosts(nextPosts)
      return true
    } catch (error) {
      message.error(error instanceof Error ? `Không thể lưu bài đăng: ${error.message}` : 'Không thể lưu bài đăng.')
      return false
    }
  }

  const visiblePosts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return posts.filter((post) => (
      (filter === 'Tất cả' || post.channel === filter)
      && (statusFilter === 'all' || post.status === statusFilter)
      && (!query || `${post.id} ${post.title} ${post.collectionLink} ${post.threadsLink}`.toLocaleLowerCase().includes(query))
    ))
  }, [filter, posts, search, statusFilter])

  const beginCreate = () => {
    setDraft(emptyPost(getNextPostId('Outfit Nam', posts)))
    setView({ mode: 'edit', postId: null })
  }

  const beginEdit = (post: ManualPost) => {
    setDraft({ ...post, products: post.products.map((product) => ({ ...product })) })
    setView({ mode: 'edit', postId: post.id })
  }

  const updateDraft = <K extends keyof ManualPost>(key: K, value: ManualPost[K]) => {
    setDraft((current) => current ? { ...current, [key]: value } : current)
  }

  const updateProduct = (productId: string, key: keyof ManualPostProduct, value: string | number) => {
    setDraft((current) => current ? {
      ...current,
      products: current.products.map((product) => product.id === productId ? { ...product, [key]: value } : product),
    } : current)
  }

  const uploadProductImage = async (productId: string, file?: File) => {
    if (!file) return
    setUploadingProductId(productId)
    try {
      const image = await readProductImage(file)
      updateProduct(productId, 'image', image)
      message.success('Đã thêm ảnh sản phẩm.')
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Không thể tải ảnh sản phẩm.')
    } finally {
      setUploadingProductId(null)
    }
  }

  const saveDraft = (status?: PostStatus) => {
    if (!draft?.title.trim()) {
      message.warning('Vui lòng nhập tiêu đề bài đăng.')
      return false
    }
    const saved = {
      ...draft,
      status: status ?? (view.mode === 'edit' && view.postId ? draft.status : 'Bản nháp'),
    }
    const nextPosts = view.mode === 'edit' && view.postId
      ? posts.map((post) => post.id === view.postId ? saved : post)
      : [saved, ...posts]
    if (!persistPosts(nextPosts)) return false
    setDraft(saved)
    setView({ mode: 'list' })
    message.success(status === 'Bản nháp' ? 'Đã lưu bản nháp.' : 'Đã cập nhật bài đăng.')
    return true
  }

  const copyText = async (value: string) => {
    if (!value) {
      message.warning('Chưa có liên kết để sao chép.')
      return
    }
    try {
      await navigator.clipboard.writeText(value)
      message.success('Đã sao chép liên kết.')
    } catch {
      message.error('Không thể sao chép liên kết. Hãy kiểm tra quyền clipboard của trình duyệt.')
    }
  }

  const columns: ColumnsType<ManualPost> = [
    { title: 'Mã bài', dataIndex: 'id', width: 90, render: (id: string) => <Text code>{id}</Text> },
    { title: 'Ngày đăng', dataIndex: 'date', width: 112, sorter: (a, b) => a.date.localeCompare(b.date), render: formatDate },
    { title: 'Kênh nào', dataIndex: 'channel', width: 154, render: (channel: PostChannel) => <Tag color={channelColor(channel)}>{channel}</Tag> },
    {
      title: 'Tiêu đề', dataIndex: 'title',
      render: (title: string, post) => (
        <button className="manual-post-title" onClick={() => beginEdit(post)} type="button">
          <Text strong>{title}</Text>
          <Text className="manual-post-subtitle">{post.caption.split('\n')[0] || 'Chưa có nội dung'}</Text>
        </button>
      ),
    },
    { title: 'Số món', dataIndex: 'products', width: 78, align: 'center', render: (products: ManualPostProduct[]) => <Tag>{products.length} món</Tag> },
    { title: 'Trạng thái', dataIndex: 'status', width: 112, render: (status: PostStatus) => <Tag color={statusColor(status)}>{status}</Tag> },
    {
      title: 'Thao tác', width: 78, align: 'center',
      render: (_, post) => (
        <div className="manual-post-actions">
          <Button aria-label={`Sửa ${post.id}`} icon={<EditOutlined />} type="text" size="small" onClick={() => beginEdit(post)} />
          <Popconfirm title="Xóa bài đăng này?" okText="Xóa" cancelText="Hủy" onConfirm={() => {
            if (persistPosts(posts.filter((item) => item.id !== post.id))) message.success('Đã xóa bài đăng.')
          }}>
            <Button aria-label={`Xóa ${post.id}`} icon={<DeleteOutlined />} type="text" size="small" danger />
          </Popconfirm>
        </div>
      ),
    },
  ]

  if (view.mode === 'edit' && draft) {
    const isNew = view.postId === null
    return (
      <div className="manual-post-page">
        <div className="manual-post-editor-header">
          <Space>
            <Button icon={<ArrowLeftOutlined />} onClick={() => setView({ mode: 'list' })}>Danh sách</Button>
            <Text code>{draft.id}</Text>
            <Title level={4}>{isNew ? 'Thêm bài đăng mới' : 'Chi tiết & Chỉnh sửa bài đăng'}</Title>
            <Tag color={statusColor(draft.status)}>{draft.status}</Tag>
          </Space>
          <Space wrap>
            {!isNew && <Button icon={<CopyOutlined />} onClick={() => void copyText(draft.collectionLink)}>Sao chép toàn bộ link</Button>}
            <Button icon={<SaveOutlined />} onClick={() => saveDraft(isNew ? 'Bản nháp' : undefined)}>{isNew ? 'Lưu nháp' : 'Lưu thay đổi'}</Button>
            {isNew && <Button type="primary" icon={<PlusOutlined />} onClick={() => saveDraft(draft.status)}>Tạo bài đăng</Button>}
          </Space>
        </div>
        <div className="manual-post-editor-grid">
          <div className="manual-post-editor-main">
            <Card className="manual-post-panel" title="Thông tin chung" extra={<Text type="secondary">Mã bài tự động theo kênh</Text>}>
              <div className="manual-post-fields">
                <label>Mã bài<Input value={draft.id} readOnly /></label>
                <label>Ngày đăng<Input type="date" value={draft.date} onChange={(event) => updateDraft('date', event.target.value)} /></label>
                <label>Kênh nào<Select value={draft.channel} options={channels.map((channel) => ({ label: channel, value: channel }))} onChange={(value: PostChannel) => {
                  updateDraft('channel', value)
                  updateDraft('id', getNextPostId(value, posts))
                }} /></label>
                <label>Trạng thái<Select value={draft.status} options={statuses.map((status) => ({ label: status, value: status }))} onChange={(value: PostStatus) => updateDraft('status', value)} /></label>
              </div>
              <label className="manual-post-field-full">Tiêu đề bài đăng<Input value={draft.title} maxLength={180} onChange={(event) => updateDraft('title', event.target.value)} placeholder="Nhập tiêu đề bài đăng..." /></label>
              <div className="manual-post-caption-label"><span>Nội dung caption trên Threads</span><Text type="secondary">{draft.caption.length} / {THREADS_MAX_TEXT_LENGTH}</Text></div>
              <TextArea rows={5} value={draft.caption} maxLength={THREADS_MAX_TEXT_LENGTH} onChange={(event) => updateDraft('caption', event.target.value)} placeholder="Nhập nội dung bài viết sẽ đăng lên Threads, kèm hashtag..." />
              {isNew && <label className="manual-post-field-full">Ghi chú lịch đăng (tùy chọn)<Input value={draft.note} onChange={(event) => updateDraft('note', event.target.value)} placeholder="VD: Đăng khung 20:00 tối thứ 7" /></label>}
            </Card>
            <Card className="manual-post-panel" title={<span>Danh sách món đồ <Tag>{draft.products.length} món</Tag><Tag color="green">Hoa hồng dự kiến: {formatCurrency(draft.products.reduce((total, product) => total + getEstimatedCommission(product), 0))}</Tag></span>} extra={<Button size="small" icon={<PlusOutlined />} onClick={() => updateDraft('products', [...draft.products, { id: crypto.randomUUID(), name: '', image: '', price: 0, link: '', commissionRate: 0 }])}>Thêm món đồ</Button>}>
              <div className="manual-product-table">
                <div className="manual-product-header"><span>#</span><span>Hình ảnh</span><span>Tên sản phẩm</span><span>Giá tham khảo</span><span>Hoa hồng (%)</span><span>Hoa hồng nhận</span><span>Link Shopee món</span><span>Xóa</span></div>
                {draft.products.map((product, index) => (
                  <div className="manual-product-row" key={product.id}>
                    <span>{index + 1}</span>
                    <div className="manual-product-image-cell">
                      {product.image ? (
                        <button
                          type="button"
                          className="manual-product-image-button"
                          aria-label={`Xem ảnh ${product.name || `sản phẩm ${index + 1}`}`}
                          onClick={() => setPreviewImage({
                            src: product.image,
                            title: product.name || `Ảnh sản phẩm ${index + 1}`,
                          })}
                        >
                          <img src={product.image} alt={product.name || 'Sản phẩm'} />
                        </button>
                      ) : <span className="manual-product-placeholder">Ảnh</span>}
                      <label className="manual-product-upload">
                        <input
                          type="file"
                          accept="image/*"
                          aria-label={`Tải ảnh cho món ${index + 1}`}
                          onChange={(event) => {
                            void uploadProductImage(product.id, event.target.files?.[0])
                            event.target.value = ''
                          }}
                        />
                        <Button size="small" icon={<UploadOutlined />} loading={uploadingProductId === product.id}>Tải</Button>
                      </label>
                      <Select
                        aria-label="Chọn ảnh sản phẩm"
                        value={product.image || undefined}
                        placeholder="Ảnh"
                        options={[jacketImage, hangerImage, walkingImage, standingImage].map((image, imageIndex) => ({ value: image, label: `Ảnh ${imageIndex + 1}` }))}
                        onChange={(value: string) => updateProduct(product.id, 'image', value)}
                      />
                    </div>
                    <Input aria-label="Tên sản phẩm" value={product.name} placeholder="Nhập tên sản phẩm..." onChange={(event) => updateProduct(product.id, 'name', event.target.value)} />
                    <InputNumber aria-label="Giá tham khảo" value={product.price} min={0} step={1000} formatter={(value) => `${value ?? ''}đ`} parser={(value) => Number(value?.replace(/[^\d]/g, '') || 0)} onChange={(value) => updateProduct(product.id, 'price', Number(value) || 0)} />
                    <InputNumber aria-label="Phần trăm hoa hồng" value={product.commissionRate ?? 0} min={0} max={100} step={0.1} precision={2} suffix="%" onChange={(value) => updateProduct(product.id, 'commissionRate', Number(value) || 0)} />
                    <Text className="manual-product-commission">{formatCurrency(getEstimatedCommission(product))}</Text>
                    <Input aria-label="Link Shopee món" value={product.link} placeholder="shope.ee/..." onChange={(event) => updateProduct(product.id, 'link', event.target.value)} />
                    <Button aria-label={`Xóa món ${index + 1}`} type="text" danger icon={<DeleteOutlined />} onClick={() => updateDraft('products', draft.products.filter((item) => item.id !== product.id))} />
                  </div>
                ))}
              </div>
            </Card>
          </div>
          <Card className="manual-post-panel manual-post-preview" title={<span><span className="manual-threads-at">@</span> Xem trước trên Threads</span>} extra={<Tag color={channelColor(draft.channel)}>{draft.channel}</Tag>}>
            <div className="manual-threads-post">
              <Avatar size={24} className="manual-threads-avatar">ON</Avatar>
              <div className="manual-threads-body">
                <div className="manual-threads-account"><Text strong>outfitnam.daily</Text><CheckOutlined /><Text type="secondary">{formatDate(draft.date)}</Text><span>···</span></div>
                <div className="manual-threads-caption">{draft.caption || 'Nội dung caption sẽ hiển thị tại đây khi bạn nhập...'}</div>
                {draft.products.some((product) => product.image) ? (
                  <div className="manual-preview-images">{draft.products.filter((product) => product.image).slice(0, 4).map((product) => <img src={product.image} alt={product.name} key={product.id} />)}</div>
                ) : <div className="manual-preview-empty">Ảnh sản phẩm</div>}
                <div className="manual-threads-stats">♡ 142 · □ 18 · ⟳ 9 · ➤</div>
                <div className="manual-threads-reply"><Avatar size={22} className="manual-threads-avatar">ON</Avatar><div><Text strong>outfitnam.daily</Text><Text> · Tác giả</Text><p>Mình tổng hợp link Shopee các set ở đây cho bạn nào cần nhé:</p><Button size="small" icon={<LinkOutlined />} onClick={() => void copyText(draft.collectionLink)}>{draft.collectionLink || 'shope.ee/...'}</Button><Tag>{draft.products.length} món</Tag></div></div>
              </div>
            </div>
          </Card>
        </div>
        <Modal
          open={Boolean(previewImage)}
          title={previewImage?.title}
          footer={null}
          centered
          onCancel={() => setPreviewImage(null)}
          width={720}
        >
          {previewImage && (
            <img className="manual-product-image-preview" src={previewImage.src} alt={previewImage.title} />
          )}
        </Modal>
      </div>
    )
  }

  return (
    <div className="manual-post-page">
      <div className="manual-post-list-header">
        <div><Title level={3}><span className="manual-post-heading-icon">@</span> Quản lý bài đăng Threads</Title></div>
        <Space wrap>
          <Button icon={<DownloadOutlined />} onClick={() => downloadCsv(visiblePosts)}>Xuất danh sách</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={beginCreate}>Thêm bài mới</Button>
        </Space>
      </div>
      <Card className="manual-post-panel manual-post-list-card">
        <div className="manual-post-list-tools">
          <div className="manual-post-filters">
            {(['Tất cả', ...channels] as ListFilter[]).map((channel) => {
              const count = channel === 'Tất cả' ? posts.length : posts.filter((post) => post.channel === channel).length
              return <Button key={channel} size="small" type={filter === channel ? 'primary' : 'default'} ghost={filter === channel} onClick={() => setFilter(channel)}>{channel} <Text type="secondary">{count}</Text></Button>
            })}
          </div>
          <Space wrap>
            <Input className="manual-post-search" prefix={<SearchOutlined />} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm mã bài, tiêu đề, link..." allowClear />
            <Select className="manual-post-status-filter" value={statusFilter} onChange={setStatusFilter} options={[{ value: 'all', label: 'Mọi trạng thái' }, ...statuses.map((status) => ({ value: status, label: status }))]} />
          </Space>
        </div>
        {visiblePosts.length ? <Table<ManualPost> columns={columns} dataSource={visiblePosts} rowKey="id" size="small" pagination={{ pageSize: 10, showSizeChanger: false, showTotal: (total) => `${total} bài đăng` }} scroll={{ x: 760 }} /> : <Empty description="Không tìm thấy bài đăng phù hợp" />}
      </Card>
      <div className="manual-post-list-footnote"><Text type="secondary">{posts.length} bài đăng · Dữ liệu được lưu trên thiết bị này</Text></div>
    </div>
  )
}
