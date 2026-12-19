import { useEffect, useState } from 'react'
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
  Tooltip,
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
import { THREADS_MAX_TEXT_LENGTH } from '../services/threadsApi'
import {
  createManualPost,
  deleteManualPost,
  getManualPost,
  fetchManualPostImage,
  listManualPosts,
  manualPostImageRequiresAuth,
  resolveManualPostImageUrl,
  updateManualPost,
  uploadManualPostImage,
} from '../services/manualPostsApi'
import type {
  ManualPostChannel as ApiPostChannel,
  ManualPostInput,
  ManualPostResponse,
  ManualPostStatus as ApiPostStatus,
  ManualPostsQuery,
} from '../services/manualPostsApi'
import './ManualPostsPage.css'

const { Text, Title } = Typography
const { TextArea } = Input

type PostStatus = 'Đã đăng' | 'Lên lịch' | 'Bản nháp'
type PostChannel = 'Outfit Nam' | 'Outfit Nữ' | 'Setup Bàn Làm Việc'
type ListFilter = 'Tất cả' | PostChannel

interface ManualPostProduct {
  id: string
  name: string
  image: string
  price: number | null
  link: string
  commissionRate: number | null
  estimatedCommission: number | null
}

interface ManualPost {
  id: string
  postCode: string
  date: string
  time: string
  channel: PostChannel
  status: PostStatus
  title: string
  caption: string
  collectionLink: string
  threadsLink: string
  note: string
  products: ManualPostProduct[]
  estimatedCommissionTotal: number | null
}

type PageView = { mode: 'list' } | { mode: 'edit'; postId: string | null }

const channels: PostChannel[] = ['Outfit Nam', 'Outfit Nữ', 'Setup Bàn Làm Việc']
const statuses: PostStatus[] = ['Đã đăng', 'Lên lịch', 'Bản nháp']

const channelToApi: Record<PostChannel, ApiPostChannel> = {
  'Outfit Nam': 'OUTFIT_MALE',
  'Outfit Nữ': 'OUTFIT_FEMALE',
  'Setup Bàn Làm Việc': 'DESK_SETUP',
}
const channelFromApi: Record<ApiPostChannel, PostChannel> = {
  OUTFIT_MALE: 'Outfit Nam',
  OUTFIT_FEMALE: 'Outfit Nữ',
  DESK_SETUP: 'Setup Bàn Làm Việc',
}
const statusToApi: Record<PostStatus, ApiPostStatus> = {
  'Bản nháp': 'DRAFT',
  'Lên lịch': 'SCHEDULED',
  'Đã đăng': 'PUBLISHED',
}
const statusFromApi: Record<ApiPostStatus, PostStatus> = {
  DRAFT: 'Bản nháp',
  SCHEDULED: 'Lên lịch',
  PUBLISHED: 'Đã đăng',
}

function fromApiPost(post: ManualPostResponse): ManualPost {
  return {
    id: post.id,
    postCode: post.postCode,
    date: post.postDate ?? '',
    time: post.postTime ?? '',
    channel: channelFromApi[post.channel],
    status: statusFromApi[post.status],
    title: post.title ?? '',
    caption: post.caption ?? '',
    collectionLink: post.collectionLink ?? '',
    threadsLink: post.threadsLink ?? '',
    note: post.scheduleNote ?? '',
    estimatedCommissionTotal: post.estimatedCommissionTotal,
    products: post.products.map((product) => ({
      id: product.id,
      name: product.name ?? '',
      image: product.imageUrl ? resolveManualPostImageUrl(product.imageUrl) : '',
      price: product.price,
      link: product.shopeeLink ?? '',
      commissionRate: product.commissionRate,
      estimatedCommission: product.estimatedCommission,
    })),
  }
}

function toApiInput(post: ManualPost, status: PostStatus): ManualPostInput {
  return {
    channel: channelToApi[post.channel],
    postDate: post.date || null,
    postTime: post.time || null,
    status: statusToApi[status],
    title: post.title.trim() || null,
    caption: post.caption || null,
    collectionLink: post.collectionLink.trim() || null,
    threadsLink: post.threadsLink.trim() || null,
    scheduleNote: post.note.trim() || null,
    products: post.products.map((product) => ({
      name: product.name.trim() || null,
      imageUrl: product.image || null,
      price: product.price,
      shopeeLink: product.link.trim() || null,
      commissionRate: product.commissionRate,
    })),
  }
}

function todayString() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function formatDate(value: string) {
  if (!value) return '—'
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('vi-VN')
}

function formatCurrency(value: number | null) {
  return value === null ? '—' : `${Math.round(value).toLocaleString('vi-VN')}đ`
}

function getEstimatedCommission(product: ManualPostProduct) {
  if (product.price === null || product.commissionRate === null) return null
  return Math.floor((product.price * product.commissionRate) / 100 + 0.5)
}

function ManualPostImage({
  src,
  alt,
  className,
}: {
  src: string
  alt: string
  className?: string
}) {
  const [imageState, setImageState] = useState<{
    src: string
    objectUrl: string
    error: string
  } | null>(null)
  const resolvedSrc = resolveManualPostImageUrl(src)
  const requiresAuth = manualPostImageRequiresAuth(resolvedSrc)
  const currentState = imageState?.src === src ? imageState : null
  const displaySrc = requiresAuth ? currentState?.objectUrl ?? '' : resolvedSrc
  const error = currentState?.error ?? ''

  useEffect(() => {
    if (!requiresAuth || !src) return
    const controller = new AbortController()
    let objectUrl: string | null = null
    void fetchManualPostImage(resolvedSrc, controller.signal)
      .then((imageBlob) => {
        if (controller.signal.aborted) return
        objectUrl = URL.createObjectURL(imageBlob)
        setImageState({ src, objectUrl, error: '' })
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setImageState({ src, objectUrl: resolvedSrc, error: '' })
        }
      })

    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [requiresAuth, resolvedSrc, src])

  return (
    <span className={`manual-image-frame ${className ?? ''}`}>
      {displaySrc && !error ? (
        <img
          src={displaySrc}
          alt={alt}
          onError={() => setImageState({
            src,
            objectUrl: '',
            error: 'Không thể hiển thị ảnh từ đường dẫn máy chủ.',
          })}
        />
      ) : (
        <span
          className={`manual-image-state ${error ? 'is-error' : ''}`}
          title={error || 'Đang tải ảnh...'}
        >
          {error ? 'Ảnh lỗi' : 'Đang tải'}
        </span>
      )}
    </span>
  )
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

function emptyPost(): ManualPost {
  return {
    id: '',
    postCode: '',
    date: todayString(),
    time: '',
    channel: 'Outfit Nam',
    status: 'Bản nháp',
    title: '',
    caption: '',
    collectionLink: '',
    threadsLink: '',
    note: '',
    products: [{
      id: crypto.randomUUID(),
      name: '',
      image: '',
      price: null,
      link: '',
      commissionRate: null,
      estimatedCommission: null,
    }],
    estimatedCommissionTotal: null,
  }
}

function buildQuery(
  filter: ListFilter,
  statusFilter: PostStatus | 'all',
  search: string,
  page: number,
  pageSize: number,
): ManualPostsQuery {
  return {
    ...(filter === 'Tất cả' ? {} : { channel: channelToApi[filter] }),
    ...(statusFilter === 'all' ? {} : { status: statusToApi[statusFilter] }),
    ...(search.trim() ? { search: search.trim() } : {}),
    page,
    pageSize,
  }
}

function downloadCsv(posts: ManualPost[]) {
  const quote = (value: string | number) => {
    const text = String(value)
    return `"${text.replace(/"/g, '""')}"`
  }
  const rows = [
    ['Mã bài', 'Ngày đăng', 'Kênh', 'Tiêu đề', 'Số món', 'Trạng thái', 'Hoa hồng dự kiến'],
    ...posts.map((post) => [
      post.postCode,
      formatDate(post.date),
      post.channel,
      post.title,
      post.products.length,
      post.status,
      formatCurrency(post.estimatedCommissionTotal),
    ]),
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
  const [posts, setPosts] = useState<ManualPost[]>([])
  const [channelCounts, setChannelCounts] = useState<Record<ListFilter, number>>({
    'Tất cả': 0,
    'Outfit Nam': 0,
    'Outfit Nữ': 0,
    'Setup Bàn Làm Việc': 0,
  })
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [refreshVersion, setRefreshVersion] = useState(0)
  const [view, setView] = useState<PageView>({ mode: 'list' })
  const [draft, setDraft] = useState<ManualPost | null>(null)
  const [filter, setFilter] = useState<ListFilter>('Tất cả')
  const [statusFilter, setStatusFilter] = useState<PostStatus | 'all'>('all')
  const [search, setSearch] = useState('')
  const [uploadingProductId, setUploadingProductId] = useState<string | null>(null)
  const [previewImage, setPreviewImage] = useState<{ src: string; title: string } | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      setIsLoading(true)
      void listManualPosts(
        buildQuery(filter, statusFilter, search, page, pageSize),
        controller.signal,
      )
        .then((response) => {
          setPosts(response.posts.map(fromApiPost))
          setTotal(response.total)
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            message.error(error instanceof Error ? error.message : 'Không thể tải danh sách bài đăng.')
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoading(false)
        })
    }, search.trim() ? 250 : 0)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [filter, message, page, pageSize, refreshVersion, search, statusFilter])

  useEffect(() => {
    const controller = new AbortController()
    const channelRequests = channels.map((channel) =>
      listManualPosts({ channel: channelToApi[channel], page: 1, pageSize: 1 }, controller.signal),
    )
    void Promise.all([
      listManualPosts({ page: 1, pageSize: 1 }, controller.signal),
      ...channelRequests,
    ])
      .then(([all, ...channelResponses]) => {
        setChannelCounts({
          'Tất cả': all.total,
          'Outfit Nam': channelResponses[0].total,
          'Outfit Nữ': channelResponses[1].total,
          'Setup Bàn Làm Việc': channelResponses[2].total,
        })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          message.error(error instanceof Error ? error.message : 'Không thể tải số lượng bài đăng.')
        }
      })

    return () => controller.abort()
  }, [message, refreshVersion])

  const beginCreate = () => {
    setDraft(emptyPost())
    setView({ mode: 'edit', postId: null })
  }

  const beginEdit = async (post: ManualPost) => {
    setIsLoadingDetail(true)
    try {
      const response = await getManualPost(post.id)
      const detail = fromApiPost(response)
      setDraft({ ...detail, products: detail.products.map((product) => ({ ...product })) })
      setView({ mode: 'edit', postId: post.id })
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Không thể tải chi tiết bài đăng.')
    } finally {
      setIsLoadingDetail(false)
    }
  }

  const updateDraft = <K extends keyof ManualPost>(key: K, value: ManualPost[K]) => {
    setDraft((current) => current ? { ...current, [key]: value } : current)
  }

  const updateProduct = (
    productId: string,
    key: keyof ManualPostProduct,
    value: string | number | null,
  ) => {
    setDraft((current) => current ? {
      ...current,
      products: current.products.map((product) =>
        product.id === productId ? { ...product, [key]: value } : product,
      ),
    } : current)
  }

  const uploadProductImage = async (productId: string, file?: File) => {
    if (!file) return
    setUploadingProductId(productId)
    try {
      const response = await uploadManualPostImage(file)
      updateProduct(productId, 'image', response.imageUrl)
      message.success('Đã tải ảnh sản phẩm lên.')
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Không thể tải ảnh sản phẩm.')
    } finally {
      setUploadingProductId(null)
    }
  }

  const savePost = async (requestedStatus?: PostStatus) => {
    if (!draft) return
    const status = requestedStatus ?? draft.status
    const payload = toApiInput(draft, status)
    setIsSaving(true)
    try {
      const response = view.mode === 'edit' && view.postId
        ? await updateManualPost(view.postId, payload)
        : await createManualPost(payload)
      setDraft(fromApiPost(response))
      setView({ mode: 'list' })
      setPage(1)
      setRefreshVersion((current) => current + 1)
      message.success(view.mode === 'edit' && view.postId ? 'Đã cập nhật bài đăng.' : 'Đã tạo bài đăng.')
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Không thể lưu bài đăng.')
    } finally {
      setIsSaving(false)
    }
  }

  const removePost = async (post: ManualPost) => {
    try {
      await deleteManualPost(post.id)
      setRefreshVersion((current) => current + 1)
      message.success('Đã xóa bài đăng.')
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Không thể xóa bài đăng.')
    }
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

  const exportPosts = async () => {
    setIsExporting(true)
    try {
      let exportPage = 1
      let totalPages = 1
      const allPosts: ManualPost[] = []
      do {
        const response = await listManualPosts(
          buildQuery(filter, statusFilter, search, exportPage, 100),
        )
        allPosts.push(...response.posts.map(fromApiPost))
        totalPages = response.totalPages
        exportPage += 1
      } while (exportPage <= totalPages)
      downloadCsv(allPosts)
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Không thể xuất danh sách bài đăng.')
    } finally {
      setIsExporting(false)
    }
  }

  const columns: ColumnsType<ManualPost> = [
    {
      title: 'Mã bài',
      dataIndex: 'postCode',
      width: 80,
      responsive: ['sm'],
      render: (code: string) => (
        <Tooltip title={code}>
          <Text code className="manual-post-code">{code}</Text>
        </Tooltip>
      ),
    },
    {
      title: 'Ngày đăng',
      dataIndex: 'date',
      width: 100,
      sorter: (a, b) => a.date.localeCompare(b.date),
      render: formatDate,
    },
    {
      title: 'Kênh nào',
      dataIndex: 'channel',
      width: 136,
      responsive: ['md'],
      render: (channel: PostChannel) => <Tag color={channelColor(channel)}>{channel}</Tag>,
    },
    {
      title: 'Tiêu đề',
      dataIndex: 'title',
      render: (title: string, post) => {
        const caption = post.caption.split('\n')[0] || 'Chưa có nội dung'
        return (
          <button className="manual-post-title" onClick={() => void beginEdit(post)} type="button">
            <Tooltip title={title || 'Chưa có tiêu đề'} placement="topLeft">
              <Text strong>{title || 'Chưa có tiêu đề'}</Text>
            </Tooltip>
            <Tooltip title={post.caption || 'Chưa có nội dung'} placement="topLeft">
              <Text className="manual-post-subtitle">{caption}</Text>
            </Tooltip>
          </button>
        )
      },
    },
    {
      title: 'Số món',
      dataIndex: 'products',
      width: 72,
      align: 'center',
      responsive: ['md'],
      render: (products: ManualPostProduct[]) => <Tag>{products.length} món</Tag>,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 100,
      responsive: ['sm'],
      render: (status: PostStatus) => <Tag color={statusColor(status)}>{status}</Tag>,
    },
    {
      title: 'Thao tác',
      width: 68,
      align: 'center',
      render: (_, post) => (
        <div className="manual-post-actions">
          <Button
            aria-label={`Sửa ${post.postCode}`}
            icon={<EditOutlined />}
            type="text"
            size="small"
            loading={isLoadingDetail}
            onClick={() => void beginEdit(post)}
          />
          <Popconfirm
            title={`Xóa bài ${post.postCode}?`}
            okText="Xóa"
            cancelText="Hủy"
            onConfirm={() => removePost(post)}
          >
            <Button
              aria-label={`Xóa ${post.postCode}`}
              icon={<DeleteOutlined />}
              type="text"
              size="small"
              danger
            />
          </Popconfirm>
        </div>
      ),
    },
  ]

  if (view.mode === 'edit' && draft) {
    const isNew = view.postId === null
    const estimatedCommissionTotal = draft.products.reduce(
      (totalAmount, product) => totalAmount + (getEstimatedCommission(product) ?? 0),
      0,
    )
    return (
      <div className="manual-post-page">
        <div className="manual-post-editor-header">
          <Space>
            <Button icon={<ArrowLeftOutlined />} onClick={() => setView({ mode: 'list' })}>Danh sách</Button>
            <Text code>{draft.postCode || 'Mã cấp khi lưu'}</Text>
            <Title level={4}>{isNew ? 'Thêm bài đăng mới' : 'Chi tiết & Chỉnh sửa bài đăng'}</Title>
            <Tag color={statusColor(draft.status)}>{draft.status}</Tag>
          </Space>
          <Space wrap>
            {!isNew && <Button icon={<CopyOutlined />} onClick={() => void copyText(draft.collectionLink)}>Sao chép toàn bộ link</Button>}
            <Button
              icon={<SaveOutlined />}
              loading={isSaving}
              onClick={() => void savePost(isNew ? 'Bản nháp' : undefined)}
            >
              {isNew ? 'Lưu nháp' : 'Lưu thay đổi'}
            </Button>
            {isNew && (
              <Button type="primary" icon={<PlusOutlined />} loading={isSaving} onClick={() => void savePost(draft.status)}>
                Tạo bài đăng
              </Button>
            )}
          </Space>
        </div>
        <div className="manual-post-editor-grid">
          <div className="manual-post-editor-main">
            <Card className="manual-post-panel" title="Thông tin chung" extra={<Text type="secondary">Backend tự cấp mã theo kênh khi lưu</Text>}>
              <div className="manual-post-fields">
                <label>Mã bài<Input value={draft.postCode} placeholder="Tự động cấp khi lưu" readOnly /></label>
                <label>Ngày đăng<Input type="date" value={draft.date} onChange={(event) => updateDraft('date', event.target.value)} /></label>
                <label>Giờ đăng<Input type="time" value={draft.time} onChange={(event) => updateDraft('time', event.target.value)} /></label>
                <label>
                  Kênh nào
                  <Select
                    value={draft.channel}
                    options={channels.map((channel) => ({ label: channel, value: channel }))}
                    onChange={(value: PostChannel) => updateDraft('channel', value)}
                  />
                </label>
                <label>
                  Trạng thái
                  <Select
                    value={draft.status}
                    options={statuses.map((status) => ({ label: status, value: status }))}
                    onChange={(value: PostStatus) => updateDraft('status', value)}
                  />
                </label>
              </div>
              <label className="manual-post-field-full">
                Tiêu đề bài đăng
                <Input value={draft.title} maxLength={180} onChange={(event) => updateDraft('title', event.target.value)} placeholder="Nhập tiêu đề bài đăng..." />
              </label>
              <div className="manual-post-caption-label">
                <span>Nội dung caption trên Threads</span>
                <Text type="secondary">{draft.caption.length} / {THREADS_MAX_TEXT_LENGTH}</Text>
              </div>
              <TextArea
                rows={5}
                value={draft.caption}
                maxLength={THREADS_MAX_TEXT_LENGTH}
                onChange={(event) => updateDraft('caption', event.target.value)}
                placeholder="Nhập nội dung bài viết sẽ đăng lên Threads, kèm hashtag..."
              />
              <div className="manual-post-fields manual-post-links">
                <label>Ghi chú lịch đăng<Input value={draft.note} onChange={(event) => updateDraft('note', event.target.value)} placeholder="VD: Đăng khung 20:00 tối thứ 7" /></label>
              </div>
            </Card>
            <Card
              className="manual-post-panel"
              title={(
                <span>
                  Danh sách món đồ <Tag>{draft.products.length} món</Tag>
                  <Tag color="green">Hoa hồng dự kiến: {formatCurrency(estimatedCommissionTotal)}</Tag>
                </span>
              )}
              extra={(
                <Button
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() => updateDraft('products', [...draft.products, {
                    id: crypto.randomUUID(),
                    name: '',
                    image: '',
                    price: null,
                    link: '',
                    commissionRate: null,
                    estimatedCommission: null,
                  }])}
                >
                  Thêm món đồ
                </Button>
              )}
            >
              <div className="manual-product-table">
                <div className="manual-product-header">
                  <span>#</span><span>Hình ảnh</span><span>Tên sản phẩm</span><span>Giá tham khảo</span>
                  <span>Hoa hồng (%)</span><span>Hoa hồng nhận</span><span>Link Shopee món</span><span>Xóa</span>
                </div>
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
                          <ManualPostImage src={product.image} alt={product.name || 'Sản phẩm'} className="manual-product-thumbnail" />
                        </button>
                      ) : <span className="manual-product-placeholder">Ảnh</span>}
                      <label className="manual-product-upload">
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/gif,image/webp"
                          aria-label={`Tải ảnh cho món ${index + 1}`}
                          onChange={(event) => {
                            void uploadProductImage(product.id, event.target.files?.[0])
                            event.target.value = ''
                          }}
                        />
                        <Button size="small" icon={<UploadOutlined />} loading={uploadingProductId === product.id}>Tải</Button>
                      </label>
                    </div>
                    <Input
                      aria-label="Tên sản phẩm"
                      value={product.name}
                      placeholder="Nhập tên sản phẩm..."
                      onChange={(event) => updateProduct(product.id, 'name', event.target.value)}
                    />
                    <InputNumber
                      aria-label="Giá tham khảo"
                      value={product.price}
                      min={0}
                      step={1000}
                      formatter={(value) => value === undefined || value === null ? '' : `${value}đ`}
                      parser={(value) => value ? Number(value.replace(/[^\d.]/g, '')) : 0}
                      onChange={(value) => updateProduct(product.id, 'price', value)}
                    />
                    <InputNumber
                      aria-label="Phần trăm hoa hồng"
                      value={product.commissionRate}
                      min={0}
                      max={100}
                      step={0.1}
                      precision={4}
                      suffix="%"
                      onChange={(value) => updateProduct(product.id, 'commissionRate', value)}
                    />
                    <Text className="manual-product-commission">{formatCurrency(getEstimatedCommission(product))}</Text>
                    <Input
                      aria-label="Link Shopee món"
                      value={product.link}
                      placeholder="https://shope.ee/..."
                      onChange={(event) => updateProduct(product.id, 'link', event.target.value)}
                    />
                    <Button
                      aria-label={`Xóa món ${index + 1}`}
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => updateDraft('products', draft.products.filter((item) => item.id !== product.id))}
                    />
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
                  <div className="manual-preview-images">
                    {draft.products.filter((product) => product.image).slice(0, 4).map((product) => (
                      <ManualPostImage src={product.image} alt={product.name} key={product.id} className="manual-preview-image" />
                    ))}
                  </div>
                ) : <div className="manual-preview-empty">Ảnh sản phẩm</div>}
                <div className="manual-threads-stats">♡ 142 · □ 18 · ⟳ 9 · ➤</div>
                <div className="manual-threads-reply">
                  <Avatar size={22} className="manual-threads-avatar">ON</Avatar>
                  <div>
                    <Text strong>outfitnam.daily</Text><Text> · Tác giả</Text>
                    <p>Mình tổng hợp link Shopee các set ở đây cho bạn nào cần nhé:</p>
                    <Button size="small" icon={<LinkOutlined />} onClick={() => void copyText(draft.collectionLink)}>
                      {draft.collectionLink || 'shope.ee/...'}
                    </Button>
                    <Tag>{draft.products.length} món</Tag>
                  </div>
                </div>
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
            <ManualPostImage src={previewImage.src} alt={previewImage.title} className="manual-product-image-preview" />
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
          <Button icon={<DownloadOutlined />} loading={isExporting} onClick={() => void exportPosts()}>Xuất danh sách</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={beginCreate}>Thêm bài mới</Button>
        </Space>
      </div>
      <Card className="manual-post-panel manual-post-list-card">
        <div className="manual-post-list-tools">
          <div className="manual-post-filters">
            {(['Tất cả', ...channels] as ListFilter[]).map((channel) => (
              <Button
                key={channel}
                size="small"
                type={filter === channel ? 'primary' : 'default'}
                ghost={filter === channel}
                onClick={() => {
                  setPage(1)
                  setFilter(channel)
                }}
              >
                {channel} <Text type="secondary">{channelCounts[channel]}</Text>
              </Button>
            ))}
          </div>
          <Space wrap>
            <Input
              className="manual-post-search"
              prefix={<SearchOutlined />}
              value={search}
              onChange={(event) => {
                setPage(1)
                setSearch(event.target.value)
              }}
              placeholder="Tìm mã, tiêu đề, caption, sản phẩm..."
              allowClear
            />
            <Select
              className="manual-post-status-filter"
              value={statusFilter}
              onChange={(value: PostStatus | 'all') => {
                setPage(1)
                setStatusFilter(value)
              }}
              options={[
                { value: 'all', label: 'Mọi trạng thái' },
                ...statuses.map((status) => ({ value: status, label: status })),
              ]}
            />
          </Space>
        </div>
        <Table<ManualPost>
          className="manual-post-list-table"
          columns={columns}
          dataSource={posts}
          rowKey="id"
          tableLayout="fixed"
          size="small"
          loading={isLoading || isLoadingDetail}
          locale={{ emptyText: <Empty description="Không tìm thấy bài đăng phù hợp" /> }}
          pagination={{
            current: page,
            pageSize,
            total,
            showSizeChanger: true,
            pageSizeOptions: [10, 20, 50, 100],
            showTotal: (count) => `${count} bài đăng`,
            onChange: (nextPage, nextPageSize) => {
              setPage(nextPage)
              setPageSize(nextPageSize)
            },
          }}
        />
      </Card>
      <div className="manual-post-list-footnote">
        <Text type="secondary">{total} bài đăng · Dữ liệu được đồng bộ với máy chủ</Text>
      </div>
    </div>
  )
}
