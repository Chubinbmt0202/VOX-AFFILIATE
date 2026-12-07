import './LinkSubIdPage.css'
import { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  App as AntdApp,
  Button,
  Card,
  Checkbox,
  Drawer,
  Input,
  InputNumber,
  Modal,
  Pagination,
  Skeleton,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
} from 'antd'
import type { TableColumnsType } from 'antd'
import {
  CloseOutlined,
  CopyOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  RobotOutlined,
  SearchOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import {
  fetchShopeeProducts,
  submitShopeeProduct,
  type ShopeeProductInput,
  type ShopeeProductRecord,
} from '../services/shopeeProductsApi'
import type { RenderProductPrefill } from '../types/renderProduct'

const { Text, Title } = Typography

type LinkStatus = 'active' | 'ending' | 'expired' | 'error' | 'paused'
type LinkFilter = 'all' | LinkStatus
type SubIdValues = [string, string, string, string]

interface LinkEntry {
  key: string
  product: string
  productId: string
  category: string
  subIds: SubIdValues
  imageUrl?: string
  images?: string[]
  shopName?: string
  productUrl: string
  shortUrl: string
  platform: 'TikTok' | 'Reels' | 'Shorts' | 'Threads'
  account: string
  commission: number
  commissionAmount?: number
  xtra: number
  price: number
  clicks: number
  orders: number
  conversionRate: number
  commissionEarned: number
  status: LinkStatus
  statusNote: string
  isPosted?: boolean
}

const initialEntries: LinkEntry[] = [
  {
    key: 'link-1',
    product: 'Kéo cắt cành inox',
    productId: 'SP-10482',
    category: 'Shopee',
    subIds: ['tiktok', 'camp_garden', 'vd118', 'post'],
    productUrl: 'shopee.vn/.../at-0482',
    shortUrl: 'vox.link/01116',
    platform: 'TikTok',
    account: 'nick_03 · Nhóm A',
    commission: 8,
    xtra: 4,
    price: 89000,
    clicks: 1240,
    orders: 62,
    conversionRate: 5,
    commissionEarned: 4020000,
    status: 'active',
    statusNote: 'Đang chạy',
  },
  {
    key: 'link-2',
    product: 'Bình gốm cắm hoa 20cm',
    productId: 'SP-20931',
    category: 'Shopee',
    subIds: ['reels', 'camp_vase', 'vd844', 'post'],
    productUrl: 'shopee.vn/.../at-0931',
    shortUrl: 'vox.link/07044',
    platform: 'Reels',
    account: 'nick_07 · Nhóm B',
    commission: 6,
    xtra: 2,
    price: 129000,
    clicks: 860,
    orders: 31,
    conversionRate: 3.6,
    commissionEarned: 3200000,
    status: 'active',
    statusNote: 'Đang chạy',
  },
  {
    key: 'link-3',
    product: 'Giấy gói hoa kraft (set 50)',
    productId: 'SP-33017',
    category: 'Shopee',
    subIds: ['shorts', 'camp_flowerwrap', 'vd891', 'bio'],
    productUrl: 'shopee.vn/.../at-2019',
    shortUrl: 'vox.link/02091',
    platform: 'Shorts',
    account: 'nick_02 · Nhóm A',
    commission: 7,
    xtra: 0,
    price: 45000,
    clicks: 2310,
    orders: 18,
    conversionRate: 0.8,
    commissionEarned: 570000,
    status: 'expired',
    statusNote: 'Từ 26/11 · đã tạm dừng 3 bài',
  },
  {
    key: 'link-4',
    product: 'Xốp cắm hoa túi 5x4x2cm',
    productId: 'SP-44120',
    category: 'Shopee',
    subIds: ['threads', 'camp_garden', 'post27', 'post'],
    productUrl: 'shopee.vn/.../at-4120',
    shortUrl: 'vox.link/02006',
    platform: 'Threads',
    account: 'nick_11 · Nhóm C',
    commission: 5,
    xtra: 3,
    price: 32000,
    clicks: 540,
    orders: 12,
    conversionRate: 2.2,
    commissionEarned: 310000,
    status: 'ending',
    statusNote: 'Từ 26/11',
  },
  {
    key: 'link-5',
    product: 'Bộ dụng cụ tỉa cành',
    productId: 'SP-51786',
    category: 'Shopee',
    subIds: ['tiktok', 'camp_garden', 'vd128', 'post'],
    productUrl: 'shopee.vn/.../at-1876',
    shortUrl: 'vox.link/01120',
    platform: 'TikTok',
    account: 'nick_01 · Nhóm A',
    commission: 9,
    xtra: 5,
    price: 159000,
    clicks: 96,
    orders: 0,
    conversionRate: 0,
    commissionEarned: 0,
    status: 'error',
    statusNote: 'Lỗi 404 từ 28/11 · đã tạm dừng 2 bài',
  },
  {
    key: 'link-6',
    product: 'Chậu nhựa treo ban công',
    productId: 'SP-61203',
    category: 'Shopee',
    subIds: ['shorts', 'camp_balcony', 'vd857', 'bio'],
    productUrl: 'shopee.vn/.../at-1203',
    shortUrl: 'vox.link/05067',
    platform: 'Shorts',
    account: 'nick_05 · Nhóm B',
    commission: 6,
    xtra: 2,
    price: 69000,
    clicks: 1980,
    orders: 71,
    conversionRate: 3.6,
    commissionEarned: 3920000,
    status: 'active',
    statusNote: 'Đang chạy',
  },
  {
    key: 'link-7',
    product: 'Phân bón hữu cơ dạng viên',
    productId: 'SP-70555',
    category: 'Shopee',
    subIds: ['tiktok', 'camp_fertilizer', 'vd122', 'post'],
    productUrl: 'shopee.vn/.../at-0555',
    shortUrl: 'vox.link/03122',
    platform: 'TikTok',
    account: 'nick_03 · Nhóm A',
    commission: 7,
    xtra: 3,
    price: 75000,
    clicks: 3470,
    orders: 118,
    conversionRate: 3.4,
    commissionEarned: 8850000,
    status: 'active',
    statusNote: 'Đang chạy',
  },
  {
    key: 'link-8',
    product: 'Hạt giống hoa hồng mini',
    productId: 'SP-81904',
    category: 'Shopee',
    subIds: ['threads', 'camp_seeds', 'post31', 'bio'],
    productUrl: 'shopee.vn/.../at-9904',
    shortUrl: 'vox.link/19914',
    platform: 'Threads',
    account: 'nick_08 · Nhóm C',
    commission: 5,
    xtra: 2,
    price: 39000,
    clicks: 410,
    orders: 9,
    conversionRate: 2.2,
    commissionEarned: 250000,
    status: 'active',
    statusNote: 'Đang chạy',
  },
]

const formatNumber = (value: number) => value.toLocaleString('vi-VN')
const formatCurrency = (value: number) =>
  `${formatNumber(value)}₫`

const statusLabels: Record<LinkStatus, string> = {
  active: 'Active',
  ending: 'Hết deal',
  expired: 'Hết hạn',
  error: 'Link lỗi',
  paused: 'Tạm dừng',
}

const subIdDefinitions = [
  { label: 'Kênh nguồn', example: 'threads' },
  { label: 'Chiến dịch', example: 'camp_summer26' },
  { label: 'Bài viết / nội dung', example: 'post_98765' },
  { label: 'Vị trí đặt link', example: 'bio hoặc post' },
] as const

const emptySubIdValues: SubIdValues = ['', '', '', '']
type SubIdOptionGroups = [string[], string[], string[], string[]]

const initialSubIdOptions: SubIdOptionGroups = [
  ['threads', 'tiktok', 'reels', 'shorts'],
  ['camp_summer26', 'camp_garden', 'camp_vase'],
  ['post_98765', 'vd118', 'vd844'],
  ['bio', 'post'],
]

const emptyShopeeProduct: ShopeeProductInput = {
  url: '',
  name: '',
  imageUrl: '',
  images: [],
  price: 0,
  originalPrice: 0,
  commissionRate: 0,
  sales: 0,
  rating: 0,
  shopName: '',
  affiliateShortUrl: '',
}

function isShopeeProductUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && (url.hostname === 'shopee.vn' || url.hostname.endsWith('.shopee.vn'))
  } catch {
    return false
  }
}

function getLinkHref(value: string): string {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`
}

function getShopeeItemId(product: ShopeeProductRecord): string {
  if (product.itemId !== undefined) return String(product.itemId)
  try {
    const url = product.productUrl ?? product.url ?? ''
    return new URL(url).pathname.split('/').filter(Boolean).at(-1) || 'SP-MỚI'
  } catch {
    return 'SP-MỚI'
  }
}

function toLinkEntry(product: ShopeeProductRecord, index: number): LinkEntry {
  const subIds: SubIdValues = [
    product.subId1 ?? product.subIds?.[0] ?? '',
    product.subId2 ?? product.subIds?.[1] ?? '',
    product.subId3 ?? product.subIds?.[2] ?? '',
    product.subId4 ?? product.subIds?.[3] ?? '',
  ]
  const source = subIds[0].toLowerCase()
  const platformBySource: Record<string, LinkEntry['platform']> = {
    tiktok: 'TikTok',
    reels: 'Reels',
    shorts: 'Shorts',
    threads: 'Threads',
  }
  const productUrl = product.productUrl ?? product.url ?? ''
  const identifier = product.id ?? product.itemId ?? `${productUrl}-${index}`

  return {
    key: `shopee-${identifier}`,
    product: product.name,
    productId: getShopeeItemId(product),
    category: 'Shopee',
    subIds,
    imageUrl: product.imageUrl,
    images: product.images,
    shopName: product.shopName,
    productUrl,
    shortUrl: product.affiliateShortUrl,
    platform: platformBySource[source] ?? 'Threads',
    account: subIds[1] || '—',
    commission: product.commissionRate,
    commissionAmount:
      product.commissionAmount ?? (product.price * product.commissionRate) / 100,
    xtra: 0,
    price: product.price,
    clicks: 0,
    orders: 0,
    conversionRate: 0,
    commissionEarned: 0,
    status: 'active',
    statusNote: 'Đang chạy',
    isPosted: product.isPosted ?? false,
  }
}

interface LinkDraft {
  product: string
  productUrl: string
  shortUrl: string
  subIds: string
}

const emptyDraft: LinkDraft = {
  product: '',
  productUrl: '',
  shortUrl: '',
  subIds: '',
}

interface LinkSubIdPageProps {
  onRenderProduct: (product: RenderProductPrefill) => void
}

export function LinkSubIdPage({ onRenderProduct }: LinkSubIdPageProps) {
  const { message, modal } = AntdApp.useApp()
  const [entries, setEntries] = useState<LinkEntry[]>([])
  const [filter, setFilter] = useState<LinkFilter>('all')
  const [search, setSearch] = useState('')
  const [platformFilter, setPlatformFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [groupFilter, setGroupFilter] = useState('all')
  const [commissionFilter, setCommissionFilter] = useState('all')
  const [sortBy, setSortBy] = useState('commission')
  const [selectedKeys, setSelectedKeys] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoadingProducts, setIsLoadingProducts] = useState(true)
  const [productsLoadError, setProductsLoadError] = useState<string | null>(null)
  const [productsReloadKey, setProductsReloadKey] = useState(0)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [draft, setDraft] = useState<LinkDraft>(emptyDraft)
  const [detailEntry, setDetailEntry] = useState<LinkEntry | null>(null)
  const [isCreateDrawerOpen, setIsCreateDrawerOpen] = useState(false)
  const [createProductForm, setCreateProductForm] = useState<ShopeeProductInput>(emptyShopeeProduct)
  const [createImagesText, setCreateImagesText] = useState('')
  const [createSubIds, setCreateSubIds] = useState<SubIdValues>(emptySubIdValues)
  const [subIdOptions, setSubIdOptions] = useState<SubIdOptionGroups>(initialSubIdOptions)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false)

  const sendToRender = (entry: LinkEntry) =>
    onRenderProduct({
      name: entry.product,
      productId: entry.productId,
      url: entry.productUrl,
      imageUrl: entry.imageUrl,
      images: [...new Set([entry.imageUrl, ...(entry.images ?? [])].filter(
        (image): image is string => Boolean(image),
      ))],
      price: entry.price,
      commissionRate: entry.commission,
      commissionAmount: entry.commissionAmount,
      shopName: entry.shopName,
    })

  useEffect(() => {
    let isCurrentRequest = true
    void fetchShopeeProducts()
      .then((products) => {
        if (!isCurrentRequest) return
        const apiEntries = products.map(toLinkEntry)
        setEntries((current) => {
          const localEntries = current.filter(
            (entry) =>
              entry.key.startsWith('local-') &&
              !apiEntries.some((apiEntry) => apiEntry.productUrl === entry.productUrl),
          )
          return [...localEntries, ...apiEntries]
        })
        setProductsLoadError(null)
      })
      .catch((error: unknown) => {
        if (!isCurrentRequest) return
        setProductsLoadError(
          error instanceof Error ? error.message : 'Không thể tải danh sách sản phẩm Shopee.',
        )
      })
      .finally(() => {
        if (isCurrentRequest) setIsLoadingProducts(false)
      })

    return () => {
      isCurrentRequest = false
    }
  }, [productsReloadKey])

  const filteredEntries = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return entries
      .filter((entry) => {
        const searchable =
          `${entry.product} ${entry.productId} ${entry.subIds.join(' ')} ${entry.shortUrl} ${entry.account}`.toLocaleLowerCase()
        return (
          (!query || searchable.includes(query)) &&
          (filter === 'all' || entry.status === filter) &&
          (platformFilter === 'all' || entry.platform === platformFilter) &&
          (categoryFilter === 'all' || entry.category === categoryFilter) &&
          (groupFilter === 'all' || entry.account.endsWith(`Nhóm ${groupFilter}`)) &&
          (commissionFilter === 'all' ||
            (commissionFilter.startsWith('xtra:')
              ? entry.xtra >= Number(commissionFilter.slice(5))
              : entry.commission + entry.xtra >= Number(commissionFilter.slice(6))))
        )
      })
      .sort((left, right) => {
        if (sortBy === 'clicks') return right.clicks - left.clicks
        if (sortBy === 'newest') return right.key.localeCompare(left.key)
        return right.commission + right.xtra - (left.commission + left.xtra)
      })
  }, [categoryFilter, commissionFilter, entries, filter, groupFilter, platformFilter, search, sortBy])

  const visibleKeys = filteredEntries.map((entry) => entry.key)
  const allVisibleSelected =
    visibleKeys.length > 0 && visibleKeys.every((key) => selectedKeys.includes(key))
  const selectedEntries = entries.filter((entry) => selectedKeys.includes(entry.key))
  const manualProductImages = [
    ...new Set([
      createProductForm.imageUrl.trim(),
      ...createImagesText.split(/[\n,]+/).map((image) => image.trim()),
    ].filter(Boolean)),
  ]
  const discountPercent =
    createProductForm.originalPrice > 0
      ? Math.max(
          0,
          Math.round((1 - createProductForm.price / createProductForm.originalPrice) * 100),
        )
      : 0

  const copyText = async (value: string, success: string) => {
    try {
      await navigator.clipboard.writeText(value)
      message.success(success)
    } catch {
      message.warning('Không thể sao chép trên trình duyệt này')
    }
  }

  const exportCsv = (rows = filteredEntries) => {
    const header =
      'Sản phẩm,Sub_ID 1 - Kênh nguồn,Sub_ID 2 - Chiến dịch,Sub_ID 3 - Bài viết/nội dung,Sub_ID 4 - Vị trí đặt link,Link rút gọn,Kênh,Tài khoản,Hoa hồng (%),Click,Đơn hàng,CR (%),Hoa hồng tạm tính,Trạng thái'
    const body = rows.map((entry) =>
      [
        entry.product,
        ...entry.subIds,
        entry.shortUrl,
        entry.platform,
        entry.account,
        entry.commission + entry.xtra,
        entry.clicks,
        entry.orders,
        entry.conversionRate,
        entry.commissionEarned,
        statusLabels[entry.status],
      ]
        .map((value) => `"${String(value).replaceAll('"', '""')}"`)
        .join(','),
    )
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${[header, ...body].join('\r\n')}`], {
        type: 'text/csv;charset=utf-8',
      }),
    )
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'quan-ly-link-sub-id.csv'
    anchor.click()
    URL.revokeObjectURL(url)
    message.success(`Đã xuất ${rows.length} link ra CSV`)
  }

  const openCreateDrawer = () => {
    setEditingKey(null)
    setDraft(emptyDraft)
    setCreateProductForm(emptyShopeeProduct)
    setCreateImagesText('')
    setCreateSubIds(emptySubIdValues)
    setSubmitError(null)
    setIsCreateDrawerOpen(true)
  }

  const closeCreateDrawer = () => {
    setIsCreateDrawerOpen(false)
    setCreateProductForm(emptyShopeeProduct)
    setCreateImagesText('')
    setCreateSubIds(emptySubIdValues)
    setSubmitError(null)
    setIsSubmittingProduct(false)
  }

  const openEditModal = (entry: LinkEntry) => {
    setEditingKey(entry.key)
    setDraft({
      product: entry.product,
      productUrl: entry.productUrl,
      shortUrl: entry.shortUrl,
      subIds: entry.subIds.join(', '),
    })
    setIsModalOpen(true)
  }

  const saveDraft = () => {
    if (!draft.product.trim() || !draft.productUrl.trim()) {
      message.warning('Vui lòng nhập tên sản phẩm và link sản phẩm')
      return
    }
    const subIds = draft.subIds
      .split(',')
      .map((value) => value.trim())
    if (subIds.length > 4) {
      message.warning('Tối đa 4 Sub_ID cho mỗi link')
      return
    }
    const subIdValues: SubIdValues = [
      subIds[0] ?? '',
      subIds[1] ?? '',
      subIds[2] ?? '',
      subIds[3] ?? '',
    ]

    if (editingKey) {
      setEntries((current) =>
        current.map((entry) =>
          entry.key === editingKey
            ? {
                ...entry,
                product: draft.product.trim(),
                productUrl: draft.productUrl.trim(),
                shortUrl: draft.shortUrl.trim() || entry.shortUrl,
                subIds: subIdValues,
              }
            : entry,
        ),
      )
      message.success('Đã cập nhật link và Sub_ID')
    } else {
      const newEntry: LinkEntry = {
        ...initialEntries[0],
        key: `link-${Date.now()}`,
        product: draft.product.trim(),
        productId: 'SP-MỚI',
        subIds: subIdValues,
        productUrl: draft.productUrl.trim(),
        shortUrl: draft.shortUrl.trim() || `vox.link/${Date.now().toString().slice(-5)}`,
        clicks: 0,
        orders: 0,
        conversionRate: 0,
        commissionEarned: 0,
        status: 'active',
        statusNote: 'Đang chạy',
      }
      setEntries((current) => [newEntry, ...current])
      setSelectedKeys((current) => [newEntry.key, ...current])
      message.success('Đã tạo link và Sub_ID')
    }
    setIsModalOpen(false)
  }

  const updateCreateSubId = (index: number, values: string[]) => {
    const value = values.at(-1) ?? ''
    const nextSubIds: SubIdValues = [...createSubIds]
    nextSubIds[index] = value
    setCreateSubIds(nextSubIds)

    if (!value) return
    const nextOptions: SubIdOptionGroups = [
      [...subIdOptions[0]],
      [...subIdOptions[1]],
      [...subIdOptions[2]],
      [...subIdOptions[3]],
    ]
    if (!nextOptions[index].includes(value)) {
      nextOptions[index].push(value)
      setSubIdOptions(nextOptions)
    }
  }

  const saveManualProduct = async () => {
    const product = {
      ...createProductForm,
      url: createProductForm.url.trim(),
      name: createProductForm.name.trim(),
      imageUrl: createProductForm.imageUrl.trim(),
      shopName: createProductForm.shopName.trim(),
      affiliateShortUrl: createProductForm.affiliateShortUrl.trim(),
      images: [
        ...new Set([
          createProductForm.imageUrl.trim(),
          ...createImagesText.split(/[\n,]+/).map((image) => image.trim()),
        ].filter(Boolean)),
      ],
      subId1: createSubIds[0],
      subId2: createSubIds[1],
      subId3: createSubIds[2],
      subId4: createSubIds[3],
    }

    if (!isShopeeProductUrl(product.url)) {
      message.warning('Vui lòng nhập URL sản phẩm HTTPS hợp lệ từ Shopee.')
      return
    }
    if (
      !product.name ||
      !product.imageUrl ||
      !product.shopName ||
      !product.affiliateShortUrl ||
      product.price <= 0 ||
      product.originalPrice <= 0 ||
      product.commissionRate < 0 ||
      product.sales < 0 ||
      product.rating < 0 ||
      product.rating > 5
    ) {
      message.warning('Vui lòng nhập đầy đủ thông tin sản phẩm hợp lệ.')
      return
    }

    setIsSubmittingProduct(true)
    setSubmitError(null)
    try {
      await submitShopeeProduct(product)
    } catch (error) {
      const errorText = error instanceof Error ? error.message : 'Không thể gửi thông tin sản phẩm Shopee.'
      setSubmitError(errorText)
      message.error(errorText)
      setIsSubmittingProduct(false)
      return
    }

    const key = `local-${Date.now()}`
    const source = createSubIds[0].toLowerCase()
    const platformBySource: Record<string, LinkEntry['platform']> = {
      tiktok: 'TikTok',
      reels: 'Reels',
      shorts: 'Shorts',
      threads: 'Threads',
    }
    const newEntry: LinkEntry = {
      ...initialEntries[0],
      key,
      product: product.name,
      productId: product.url.split('/').filter(Boolean).at(-1) || 'SP-MỚI',
      category: 'Shopee',
      subIds: [...createSubIds],
      imageUrl: product.imageUrl,
      shopName: product.shopName,
      productUrl: product.url,
      shortUrl: product.affiliateShortUrl,
      platform: platformBySource[source] ?? 'Threads',
      account: createSubIds[1] || '—',
      commission: product.commissionRate,
      commissionAmount: (product.price * product.commissionRate) / 100,
      xtra: 0,
      price: product.price,
      clicks: 0,
      orders: 0,
      conversionRate: 0,
      commissionEarned: 0,
      status: 'active',
      statusNote: 'Đang chạy',
      isPosted: false,
    }
    setEntries((current) => [newEntry, ...current])
    setSelectedKeys((current) => [newEntry.key, ...current])
    setProductsLoadError(null)
    setIsLoadingProducts(false)
    message.success('Đã gửi thông tin sản phẩm và tạo link cùng 4 Sub_ID.')
    closeCreateDrawer()
  }

  const generateSubIds = () => {
    const targets = selectedEntries.length ? selectedEntries : filteredEntries
    if (!targets.length) {
      message.info('Không có link để tạo Sub_ID')
      return
    }
    setEntries((current) =>
      current.map((entry) =>
        targets.some((target) => target.key === entry.key)
          ? {
              ...entry,
          subIds: [
            entry.subIds[0] || `sub1_${entry.key.replace('link-', '')}`,
            entry.subIds[1] || `sub2_${entry.key.replace('link-', '')}`,
            entry.subIds[2] || `sub3_${entry.key.replace('link-', '')}`,
            entry.subIds[3] || `sub4_${entry.key.replace('link-', '')}`,
          ],
            }
          : entry,
      ),
    )
    message.success(`Đã tạo Sub_ID cho ${targets.length} link`)
  }

  const removeEntry = (key: string) => {
    setEntries((current) => current.filter((entry) => entry.key !== key))
    setSelectedKeys((current) => current.filter((item) => item !== key))
  }

  const columns: TableColumnsType<LinkEntry> = [
    {
      title: (
        <Checkbox
          checked={allVisibleSelected}
          indeterminate={selectedKeys.length > 0 && !allVisibleSelected}
          onChange={(event) =>
            setSelectedKeys((current) =>
              event.target.checked
                ? [...new Set([...current, ...visibleKeys])]
                : current.filter((key) => !visibleKeys.includes(key)),
            )
          }
          aria-label="Chọn tất cả link"
        />
      ),
      key: 'select',
      width: 38,
      align: 'center',
      render: (_, entry) => (
        <Checkbox
          checked={selectedKeys.includes(entry.key)}
          onChange={(event) =>
            setSelectedKeys((current) =>
              event.target.checked
                ? [...current, entry.key]
                : current.filter((key) => key !== entry.key),
            )
          }
          aria-label={`Chọn ${entry.product}`}
        />
      ),
    },
    {
      title: 'SẢN PHẨM',
      key: 'product',
      width: 220,
      render: (_, entry) => (
        <div className="link-product-cell">
          {entry.imageUrl ? (
            <img className="link-product-thumb link-product-thumb-image" src={entry.imageUrl} alt="" />
          ) : (
            <span className="link-product-thumb" aria-hidden="true">
              {entry.product.charAt(0)}
            </span>
          )}
          <div className="link-product-copy">
            <Text className="link-product-name" ellipsis title={entry.product}>
              {entry.product}
            </Text>
            <Text className="link-muted">{entry.productId}</Text>
          </div>
        </div>
      ),
    },
    {
      title: 'CẤU TRÚC SUB_ID',
      key: 'subids',
      width: 128,
      render: (_, entry) => (
        <div className="link-subid-cell">
          {entry.subIds.map((subId, index) => (
            <Text
              key={`${entry.key}-sub-${index}`}
              className="link-subid-line"
              title={`subId${index + 1} · ${subIdDefinitions[index].label}: ${subId || '—'}`}
            >
              <span>subId{index + 1}</span>
              <b>{subId || '—'}</b>
            </Text>
          ))}
          <Button
            type="link"
            size="small"
            icon={<CopyOutlined />}
            onClick={() => void copyText(entry.subIds.join(' · '), 'Đã sao chép Sub_ID')}
          >
            Copy
          </Button>
        </div>
      ),
    },
    {
      title: 'LINK AFFILIATE',
      key: 'short-link',
      width: 132,
      render: (_, entry) => (
        <div className="link-url-cell">
          <a
            href={getLinkHref(entry.shortUrl)}
            onClick={(event) => {
              event.preventDefault()
              void copyText(getLinkHref(entry.shortUrl), 'Đã sao chép link rút gọn')
            }}
          >
            {entry.shortUrl}
          </a>
          <Text ellipsis title={entry.productUrl}>{entry.productUrl}</Text>
          <Button
            type="link"
            size="small"
            icon={<CopyOutlined />}
            onClick={() => void copyText(getLinkHref(entry.shortUrl), 'Đã sao chép link')}
          >
            Copy link
          </Button>
        </div>
      ),
    },
    {
      title: 'CỬA HÀNG',
      key: 'shop',
      width: 108,
      render: (_, entry) => (
        <Text className="link-muted" ellipsis={{ tooltip: entry.shopName || '—' }}>
          {entry.shopName || '—'}
        </Text>
      ),
    },
    {
      title: 'HOA HỒNG & GIÁ',
      key: 'commission',
      width: 106,
      render: (_, entry) => (
        <div className="link-commission-cell">
          <Text strong>{entry.commission}% hoa hồng</Text>
          <Text className="link-muted">~{formatCurrency(entry.commissionAmount ?? 0)}</Text>
        </div>
      ),
    },
    {
      title: 'TRẠNG THÁI ĐĂNG BÀI',
      key: 'posted-status',
      width: 120,
      render: (_, entry) => (
        <div className="link-status-cell">
          <Tag
            bordered={false}
            color={entry.isPosted ? 'green' : 'default'}
          >
            {entry.isPosted ? 'Đã đăng' : 'Chưa đăng'}
          </Tag>
        </div>
      ),
    },
    {
      title: 'THAO TÁC',
      key: 'actions',
      width: 146,
      fixed: 'right',
      render: (_, entry) => (
        <Space size={4}>
          <Button
            size="small"
            aria-label={`Xem chi tiết ${entry.product}`}
            icon={<EyeOutlined />}
            onClick={() => setDetailEntry(entry)}
          />
          <Button
            size="small"
            onClick={() => sendToRender(entry)}
          >
            Render AI
          </Button>
          <Button
            size="small"
            aria-label={`Sửa ${entry.product}`}
            icon={<EditOutlined />}
            onClick={() => openEditModal(entry)}
          />
          <Button
            size="small"
            danger
            aria-label={`Xóa ${entry.product}`}
            icon={<DeleteOutlined />}
            onClick={() =>
              modal.confirm({
                title: 'Xóa link này?',
                content: `Link của sản phẩm “${entry.product}” sẽ bị xóa khỏi danh sách.`,
                okText: 'Xóa link',
                cancelText: 'Hủy',
                okButtonProps: { danger: true },
                onOk: () => removeEntry(entry.key),
              })
            }
          />
        </Space>
      ),
    },
  ]

  const countForStatus = (status: LinkFilter) =>
    status === 'all' ? entries.length : entries.filter((entry) => entry.status === status).length

  return (
    <main className="link-subid-page">
      <header className="link-subid-header">
        <Title level={3}>Quản lý Link &amp; Sub_ID</Title>
        <Select
          defaultValue="7"
          aria-label="Khoảng thời gian thống kê"
          options={[
            { value: '7', label: '7 ngày qua' },
            { value: '30', label: '30 ngày qua' },
            { value: 'all', label: 'Tất cả thời gian' },
          ]}
        />
      </header>

      <section className="link-summary-grid" aria-label="Thống kê link">
        <Card className="link-summary-card">
          <Text className="link-summary-label">Link đang hoạt động</Text>
          <div className="link-summary-value">1.284 <span>/ 1.420 link</span></div>
          <div className="link-meter"><i style={{ width: '90%' }} /><b style={{ width: '5%' }} /><em style={{ width: '5%' }} /></div>
          <Text className="link-summary-note">18 hết deal · 9 hết hàng · 109 link lỗi</Text>
        </Card>
        <Card className="link-summary-card">
          <Text className="link-summary-label">Tổng lượt click</Text>
          <div className="link-summary-value">48.920</div>
          <div className="link-meter link-meter-warm"><i style={{ width: '57%' }} /><b style={{ width: '19%' }} /><em style={{ width: '24%' }} /></div>
          <Text className="link-summary-note link-positive">↑ 12,4% so với kỳ trước</Text>
        </Card>
        <Card className="link-summary-card">
          <Text className="link-summary-label">CR% · Đơn phát sinh</Text>
          <div className="link-summary-value">3,1% <span>· 1.517 đơn</span></div>
          <div className="link-meter"><i style={{ width: '62%' }} /><b style={{ width: '38%' }} /></div>
          <Text className="link-summary-note link-positive">↑ 0,4 điểm so với kỳ trước</Text>
        </Card>
        <Card className="link-summary-card">
          <Text className="link-summary-label">Hoa hồng tạm tính</Text>
          <div className="link-summary-value">18.450.000₫</div>
          <div className="link-meter link-meter-blue"><i style={{ width: '72%' }} /><b style={{ width: '28%' }} /></div>
          <Text className="link-summary-note">Có bản 11,2tr · Xtra 7,25tr · chưa đối soát</Text>
        </Card>
      </section>

      <div className="link-main-actions">
        <Space wrap>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreateDrawer}>
            Tạo Link &amp; Sub_ID
          </Button>
          <Button icon={<ThunderboltOutlined />} onClick={generateSubIds}>
            Gen Sub_ID hàng loạt
          </Button>
          <Button icon={<DownloadOutlined />} onClick={() => exportCsv()}>
            Xuất CSV
          </Button>
          <Button
            icon={<CopyOutlined />}
            onClick={() => {
              const rows = selectedEntries.length ? selectedEntries : filteredEntries
              void copyText(rows.map((entry) => entry.shortUrl).join('\n'), `Đã sao chép ${rows.length} link`)
            }}
          >
            Copy hàng loạt
          </Button>
        </Space>
      </div>

      <section className="link-list-panel" aria-label="Danh sách link và Sub_ID">
        <div className="link-filter-toolbar">
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setCurrentPage(1)
            }}
            prefix={<SearchOutlined />}
            placeholder="Tìm sản phẩm, Sub_ID, link..."
            allowClear
          />
          <Select
            value={categoryFilter}
            onChange={setCategoryFilter}
            aria-label="Lọc nguồn hàng"
            options={[
              { value: 'all', label: 'Sàn: Shopee, TikTok Shop, Lazada' },
              { value: 'Shopee', label: 'Shopee' },
              { value: 'TikTok Shop', label: 'TikTok Shop' },
              { value: 'Lazada', label: 'Lazada' },
            ]}
          />
          <Select
            value={platformFilter}
            onChange={setPlatformFilter}
            aria-label="Lọc kênh đăng"
            options={[
              { value: 'all', label: 'Kênh: Tất cả' },
              ...(['TikTok', 'Reels', 'Shorts', 'Threads'] as const).map((value) => ({ value, label: value })),
            ]}
          />
          <Select
            value={groupFilter}
            onChange={setGroupFilter}
            aria-label="Lọc nhóm tài khoản"
            options={[
              { value: 'all', label: 'Nhóm nick: A, B, C' },
              { value: 'A', label: 'Nhóm A' },
              { value: 'B', label: 'Nhóm B' },
              { value: 'C', label: 'Nhóm C' },
            ]}
          />
          <Select
            value={commissionFilter}
            onChange={setCommissionFilter}
            aria-label="Lọc hoa hồng"
            options={[
              { value: 'all', label: 'Hoa hồng Xtra: Tất cả' },
              { value: 'xtra:3', label: 'Từ 3% Xtra' },
              { value: 'xtra:5', label: 'Từ 5% Xtra' },
              { value: 'total:8', label: 'Từ 8% tổng' },
            ]}
          />
          <Select
            value={sortBy}
            onChange={setSortBy}
            aria-label="Sắp xếp"
            options={[
              { value: 'commission', label: 'Sắp xếp: Hoa hồng cao nhất' },
              { value: 'clicks', label: 'Lượt click cao nhất' },
              { value: 'newest', label: 'Mới tạo gần đây' },
            ]}
          />
        </div>

        <nav className="link-status-tabs" aria-label="Lọc trạng thái">
          {(['all', 'active', 'ending', 'expired', 'error', 'paused'] as const).map((status) => (
            <button
              key={status}
              type="button"
              className={filter === status ? 'active' : ''}
              onClick={() => {
                setFilter(status)
                setCurrentPage(1)
              }}
            >
              {status === 'all' ? 'Tất cả' : statusLabels[status]}
              <span>{formatNumber(countForStatus(status))}</span>
            </button>
          ))}
        </nav>

        {selectedKeys.length > 0 && (
          <div className="link-selection-toolbar">
            <Text strong>Đã chọn {selectedKeys.length} link</Text>
            <Button type="link" icon={<RobotOutlined />} onClick={() => message.info('Đang đưa link đã chọn vào hàng đợi Render AI')}>
              Đẩy sang Render AI
            </Button>
            <Button type="link" icon={<ThunderboltOutlined />} onClick={generateSubIds}>
              Gen Sub_ID
            </Button>
            <Button type="link" icon={<DownloadOutlined />} onClick={() => exportCsv(selectedEntries)}>
              Xuất CSV
            </Button>
            <Button
              type="link"
              onClick={() =>
                modal.confirm({
                  title: `Xóa ${selectedKeys.length} link đã chọn?`,
                  content: 'Các link này sẽ bị xóa khỏi danh sách quản lý.',
                  okText: 'Xóa link',
                  cancelText: 'Hủy',
                  okButtonProps: { danger: true },
                  onOk: () => {
                    setEntries((current) =>
                      current.filter((entry) => !selectedKeys.includes(entry.key)),
                    )
                    setSelectedKeys([])
                    message.success('Đã xóa các link đã chọn')
                  },
                })
              }
            >
              Xóa
            </Button>
          </div>
        )}

        <div className="link-table-scroll">
          {productsLoadError && (
            <Alert
              type="error"
              showIcon
              message="Không tải được danh sách sản phẩm Shopee"
              description={productsLoadError}
              action={
                <Button
                  size="small"
                  onClick={() => {
                    setProductsLoadError(null)
                    setIsLoadingProducts(true)
                    setProductsReloadKey((current) => current + 1)
                  }}
                >
                  Thử lại
                </Button>
              }
            />
          )}
          {isLoadingProducts ? (
            <div className="link-products-skeleton" aria-label="Đang tải danh sách sản phẩm">
              <Skeleton active paragraph={{ rows: 7 }} />
            </div>
          ) : (
            <Table<LinkEntry>
              rowKey="key"
              columns={columns}
              dataSource={filteredEntries}
              pagination={false}
              scroll={{ x: 1120 }}
              size="small"
              locale={{ emptyText: 'Chưa có sản phẩm Shopee nào.' }}
              rowClassName={(entry) =>
                selectedKeys.includes(entry.key) ? 'link-subid-row link-subid-row-selected' : 'link-subid-row'
              }
            />
          )}
        </div>
        <footer className="link-pagination-footer">
          <Text>
            Hiển thị {filteredEntries.length ? (currentPage - 1) * 20 + 1 : 0}–
            {(currentPage - 1) * 20 + filteredEntries.length} / {formatNumber(countForStatus(filter))} link · 20 dòng/trang
          </Text>
          <Pagination
            size="small"
            current={currentPage}
            pageSize={20}
            total={countForStatus(filter)}
            showSizeChanger={false}
            onChange={setCurrentPage}
          />
        </footer>
      </section>

      <Modal
        title={editingKey ? 'Chỉnh sửa Link & Sub_ID' : 'Tạo Link & Sub_ID'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={saveDraft}
        okText={editingKey ? 'Lưu thay đổi' : 'Tạo link'}
        cancelText="Hủy"
        destroyOnHidden
      >
        <div className="link-modal-fields">
          <label>
            <span>Tên sản phẩm</span>
            <Input
              value={draft.product}
              onChange={(event) => setDraft((current) => ({ ...current, product: event.target.value }))}
              placeholder="Ví dụ: Kéo cắt cành inox"
            />
          </label>
          <label>
            <span>Link sản phẩm</span>
            <Input
              value={draft.productUrl}
              onChange={(event) => setDraft((current) => ({ ...current, productUrl: event.target.value }))}
              placeholder="Dán link sản phẩm Shopee, TikTok Shop..."
            />
          </label>
          <label>
            <span>Link rút gọn (không bắt buộc)</span>
            <Input
              value={draft.shortUrl}
              onChange={(event) => setDraft((current) => ({ ...current, shortUrl: event.target.value }))}
              placeholder="vox.link/..."
            />
          </label>
          <label>
            <span>Sub_ID (tối đa 4, phân cách bằng dấu phẩy)</span>
            <Input
              value={draft.subIds}
              onChange={(event) => setDraft((current) => ({ ...current, subIds: event.target.value }))}
              placeholder="threads, camp_summer26, post_98765, bio"
            />
          </label>
        </div>
      </Modal>

      <Drawer
        title="Tạo link Shopee & Sub_ID"
        open={isCreateDrawerOpen}
        onClose={closeCreateDrawer}
        width={1000}
        className="link-create-drawer"
        destroyOnHidden
        footer={
          <div className="link-create-footer">
            <Button onClick={closeCreateDrawer}>Hủy</Button>
            <Button
              type="primary"
              onClick={() => void saveManualProduct()}
              loading={isSubmittingProduct}
            >
              Tạo link &amp; Sub_ID
            </Button>
          </div>
        }
      >
        <div className="link-create-form">
          <div className="link-create-fields">
            <label>
              <span>URL sản phẩm Shopee</span>
              <Input
                value={createProductForm.url}
                onChange={(event) =>
                  setCreateProductForm((current) => ({ ...current, url: event.target.value }))
                }
                placeholder="https://shopee.vn/product/123456789/23456789012"
              />
            </label>
            <label>
              <span>Tên sản phẩm</span>
              <Input
                value={createProductForm.name}
                onChange={(event) =>
                  setCreateProductForm((current) => ({ ...current, name: event.target.value }))
                }
                placeholder="Tên sản phẩm"
              />
            </label>
            <label>
              <span>Ảnh đại diện (imageUrl)</span>
              <Input
                value={createProductForm.imageUrl}
                onChange={(event) =>
                  setCreateProductForm((current) => ({ ...current, imageUrl: event.target.value }))
                }
                placeholder="https://example.com/product.jpg"
              />
            </label>
            <label>
              <span>Danh sách ảnh (mỗi URL một dòng)</span>
              <Input.TextArea
                rows={2}
                value={createImagesText}
                onChange={(event) => setCreateImagesText(event.target.value)}
                placeholder={'https://example.com/product-1.jpg\nhttps://example.com/product-2.jpg'}
              />
            </label>
            {manualProductImages.length > 0 && (
              <div className="link-image-attach-preview">
                <Text type="secondary">Xem trước ảnh sản phẩm</Text>
                <div className="link-image-attach-list">
                  {manualProductImages.map((image, index) => (
                    <figure key={`${image}-${index}`}>
                      <img
                        src={image}
                        alt={`${createProductForm.name || 'Sản phẩm'} - ảnh ${index + 1}`}
                      />
                      <figcaption>{index === 0 ? 'Ảnh đại diện' : `Ảnh ${index + 1}`}</figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}
            <div className="link-manual-numbers-grid">
              <label>
                <span>Giá hiện tại</span>
                <InputNumber
                  min={0}
                  value={createProductForm.price || null}
                  onChange={(value) =>
                    setCreateProductForm((current) => ({ ...current, price: value ?? 0 }))
                  }
                  placeholder="249000"
                  style={{ width: '100%' }}
                />
              </label>
              <label>
                <span>Giá gốc</span>
                <InputNumber
                  min={0}
                  value={createProductForm.originalPrice || null}
                  onChange={(value) =>
                    setCreateProductForm((current) => ({ ...current, originalPrice: value ?? 0 }))
                  }
                  placeholder="399000"
                  style={{ width: '100%' }}
                />
              </label>
              <label>
                <span>Hoa hồng (%)</span>
                <InputNumber
                  min={0}
                  value={createProductForm.commissionRate || null}
                  onChange={(value) =>
                    setCreateProductForm((current) => ({ ...current, commissionRate: value ?? 0 }))
                  }
                  placeholder="12.5"
                  style={{ width: '100%' }}
                />
              </label>
              <label>
                <span>Đã bán</span>
                <InputNumber
                  min={0}
                  value={createProductForm.sales || null}
                  onChange={(value) =>
                    setCreateProductForm((current) => ({ ...current, sales: value ?? 0 }))
                  }
                  placeholder="1540"
                  style={{ width: '100%' }}
                />
              </label>
              <label>
                <span>Đánh giá</span>
                <InputNumber
                  min={0}
                  max={5}
                  step={0.1}
                  precision={1}
                  value={createProductForm.rating || null}
                  onChange={(value) =>
                    setCreateProductForm((current) => ({ ...current, rating: value ?? 0 }))
                  }
                  placeholder="4.9"
                  style={{ width: '100%' }}
                />
              </label>
            </div>
            <label>
              <span>Tên shop</span>
              <Input
                value={createProductForm.shopName}
                onChange={(event) =>
                  setCreateProductForm((current) => ({ ...current, shopName: event.target.value }))
                }
                placeholder="Tên shop"
              />
            </label>
            <label>
              <span>Link Affiliate rút gọn</span>
              <Input
                value={createProductForm.affiliateShortUrl}
                onChange={(event) =>
                  setCreateProductForm((current) => ({
                    ...current,
                    affiliateShortUrl: event.target.value,
                  }))
                }
                placeholder="https://s.shopee.vn/..."
              />
            </label>

            {submitError && (
              <Alert
                type="error"
                showIcon
                message="Không gửi được thông tin sản phẩm"
                description={submitError}
              />
            )}
          </div>

          <div className="link-create-side">
            {(createProductForm.name || createProductForm.imageUrl) && (
              <Card className="link-product-preview-card" size="small">
                <div className="link-product-preview">
                  {createProductForm.imageUrl && (
                    <img
                      className="link-product-preview-image"
                      src={createProductForm.imageUrl}
                      alt={createProductForm.name || 'Ảnh sản phẩm'}
                    />
                  )}
                  <div className="link-product-preview-info">
                    <Text strong>{createProductForm.name || 'Tên sản phẩm'}</Text>
                    <Text type="secondary">{createProductForm.shopName || 'Tên shop'}</Text>
                    <Text type="secondary">{createProductForm.url || 'URL sản phẩm Shopee'}</Text>
                  </div>
                </div>

                <div className="link-product-preview-grid">
                  <div><Text type="secondary">Giá hiện tại</Text><strong>{formatCurrency(createProductForm.price)}</strong></div>
                  <div><Text type="secondary">Giá gốc</Text><strong>{formatCurrency(createProductForm.originalPrice)}</strong></div>
                  <div><Text type="secondary">Giảm giá</Text><strong>{discountPercent}%</strong></div>
                  <div><Text type="secondary">Hoa hồng</Text><strong>{createProductForm.commissionRate}%</strong></div>
                  <div>
                    <Text type="secondary">Tiền hoa hồng ước tính</Text>
                    <strong>
                      {formatCurrency(Math.round(createProductForm.price * createProductForm.commissionRate / 100))}
                    </strong>
                  </div>
                  <div><Text type="secondary">Đã bán</Text><strong>{formatNumber(createProductForm.sales)}</strong></div>
                  <div><Text type="secondary">Đánh giá</Text><strong>{createProductForm.rating.toFixed(1)} / 5</strong></div>
                </div>

                <div className="link-product-preview-urls">
                  <Text type="secondary">Link sản phẩm</Text>
                  <a href={getLinkHref(createProductForm.url)} target="_blank" rel="noreferrer">
                    {createProductForm.url || 'Chưa nhập'}
                  </a>
                  <Text type="secondary">Link Affiliate</Text>
                  <a href={getLinkHref(createProductForm.affiliateShortUrl)} target="_blank" rel="noreferrer">
                    {createProductForm.affiliateShortUrl || 'Chưa nhập'}
                  </a>
                </div>
              </Card>
            )}

            <section className="link-create-subids">
              <div>
                <Text strong>Thiết lập 4 Sub_ID</Text>
                <Text type="secondary">Mỗi trường tương ứng với một chiều theo dõi riêng.</Text>
              </div>
              {subIdDefinitions.map((definition, index) => (
                <label key={definition.label}>
                  <span>subId{index + 1} · {definition.label}</span>
                  <Select
                    mode="tags"
                    maxCount={1}
                    value={createSubIds[index] ? [createSubIds[index]] : []}
                    onChange={(values: string[]) => updateCreateSubId(index, values)}
                    options={subIdOptions[index].map((value) => ({ value, label: value }))}
                    placeholder={definition.example}
                    tokenSeparators={[',']}
                  />
                </label>
              ))}
            </section>
          </div>
        </div>
      </Drawer>

      {detailEntry && (
        <LinkDetailDrawer
          key={detailEntry.key}
          entry={detailEntry}
          onRenderProduct={() => sendToRender(detailEntry)}
          onClose={() => setDetailEntry(null)}
          onCopy={(value) => void copyText(value, 'Đã sao chép link rút gọn')}
          onToggleStatus={() => {
            const nextStatus = detailEntry.status === 'active' ? 'paused' : 'active'
            setEntries((current) =>
              current.map((entry) =>
                entry.key === detailEntry.key
                  ? {
                      ...entry,
                      status: nextStatus,
                      statusNote: nextStatus === 'active' ? 'Đang chạy' : 'Đã tạm dừng',
                    }
                  : entry,
              ),
            )
            setDetailEntry((current) =>
              current
                ? {
                    ...current,
                    status: nextStatus,
                    statusNote: nextStatus === 'active' ? 'Đang chạy' : 'Đã tạm dừng',
                  }
                : current,
            )
            message.success(nextStatus === 'active' ? 'Đã kích hoạt lại link' : 'Đã tạm dừng link')
          }}
        />
      )}
    </main>
  )
}

interface LinkDetailDrawerProps {
  entry: LinkEntry
  onRenderProduct: () => void
  onClose: () => void
  onCopy: (value: string) => void
  onToggleStatus: () => void
}

const hourlyClicks = [5, 3, 3, 3, 4, 7, 12, 17, 18, 15, 13, 17, 21, 18, 14, 17, 21, 29, 42, 52, 48, 32, 19, 10]

function LinkDetailDrawer({
  entry,
  onRenderProduct,
  onClose,
  onCopy,
  onToggleStatus,
}: LinkDetailDrawerProps) {
  const { message } = AntdApp.useApp()
  const [source, setSource] = useState(entry.subIds[0] || entry.platform.toLowerCase())
  const [campaign, setCampaign] = useState(entry.subIds[1] || '')
  const [contentId, setContentId] = useState(entry.subIds[2] || '')
  const [placement, setPlacement] = useState(entry.subIds[3] || 'post')
  const [addSuffix, setAddSuffix] = useState(true)
  const [normalizeText, setNormalizeText] = useState(true)
  const normalizeSubId = (value: string) =>
    normalizeText
      ? value
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .replace(/[^a-z0-9_]+/g, '_')
      : value
  const previewSubId = [
    normalizeSubId(source),
    normalizeSubId(campaign),
    normalizeSubId(contentId),
    normalizeSubId(placement),
  ].join('_')

  const subIdLabels = ['Kênh nguồn', 'Chiến dịch', 'Bài viết/nội dung', 'Vị trí đặt link']
  const contentItems = [
    {
      name: 'video_118.mp4',
      description: `Render AI #R-0452 · ${entry.platform} ${entry.account.split(' · ')[0]}`,
      status: 'Đã đăng 26/11',
      tone: 'success',
      color: '#f1b6ab',
    },
    {
      name: 'video_121.mp4',
      description: `Render AI #R-0457 · ${entry.platform} ${entry.account.split(' · ')[0]}`,
      status: 'Lên lịch 19:00 29/11',
      tone: 'warning',
      color: '#e8d99d',
    },
    {
      name: 'carousel_07.png',
      description: 'Kho Media Gốc · chưa render',
      status: 'Chưa đăng',
      tone: 'warning',
      color: '#b5d1c1',
    },
  ]

  return (
    <Drawer
      open
      onClose={onClose}
      width={560}
      className="link-detail-drawer"
      title={null}
      closable
      footer={(
        <div className="link-detail-footer">
          <Button type="primary" onClick={() => message.success('Đã lưu quy tắc Sub_ID')}>
            Lưu quy tắc
          </Button>
          <Button icon={<RobotOutlined />} onClick={onRenderProduct}>
            Đẩy sang Render AI
          </Button>
          <Button onClick={onToggleStatus}>
            {entry.status === 'active' ? 'Tạm dừng link' : 'Kích hoạt link'}
          </Button>
        </div>
      )}
      destroyOnHidden
    >
      <div className="link-detail-content">
        <Button
          className="link-detail-close"
          type="text"
          aria-label="Đóng chi tiết sản phẩm"
          icon={<CloseOutlined />}
          onClick={onClose}
        />
        <header className="link-detail-heading">
          <div className="link-detail-heading-copy">
            <Text className="link-detail-title">{entry.subIds.join('_')}</Text>
            <Tag bordered={false} className={`link-status-tag link-status-${entry.status}`}>
              {statusLabels[entry.status]}
            </Tag>
          </div>
          <div className="link-detail-product">
            <span className="link-detail-thumb" aria-hidden="true">{entry.product.charAt(0)}</span>
            <div className="link-detail-product-copy">
              <Text strong>{entry.product}</Text>
              <Text className="link-muted">
                {entry.productId} · {entry.category} · {entry.commission}% + {entry.xtra}% Xtra · {formatCurrency(entry.price)}
              </Text>
            </div>
          </div>
          <div className="link-detail-short-url">
            <Text>Link rút gọn:</Text>
            <a href={getLinkHref(entry.shortUrl)} onClick={(event) => {
              event.preventDefault()
              onCopy(getLinkHref(entry.shortUrl))
            }}>
              {entry.shortUrl}
            </a>
            <Button size="small" icon={<CopyOutlined />} onClick={() => onCopy(getLinkHref(entry.shortUrl))}>
              Copy
            </Button>
          </div>
        </header>

        <section className="link-detail-metrics" aria-label="Hiệu suất sản phẩm">
          <div className="link-detail-metric"><Text>Click</Text><strong>{formatNumber(entry.clicks)}</strong></div>
          <div className="link-detail-metric"><Text>Đơn</Text><strong>{formatNumber(entry.orders)}</strong></div>
          <div className="link-detail-metric"><Text>CR</Text><strong>{entry.conversionRate}%</strong></div>
          <div className="link-detail-metric"><Text>Hoa hồng tạm tính</Text><strong>{formatCurrency(entry.commissionEarned)}</strong></div>
        </section>

        <section className="link-detail-section">
          <h3>Click theo giờ (7 ngày)</h3>
          <div className="link-hourly-chart" role="img" aria-label="Biểu đồ click theo giờ, cao điểm từ 19 giờ đến 21 giờ">
            {hourlyClicks.map((value, index) => (
              <span
                key={index}
                className={index >= 18 && index <= 20 ? 'peak' : ''}
                style={{ height: `${Math.max(4, value * 2)}px` }}
              />
            ))}
          </div>
          <div className="link-hourly-labels"><span>0h</span><span>Cao điểm 19h–21h</span><span>23h</span></div>
        </section>

        <section className="link-detail-section">
          <h3>Phân tách Sub_ID</h3>
          <div className="link-detail-subids">
            {entry.subIds.map((value, index) => (
              <div className="link-detail-subid-row" key={`${entry.key}-detail-sub-${index}`}>
                <Text>sub{index + 1} · {subIdLabels[index]}</Text>
                <code>{value || '—'}</code>
              </div>
            ))}
          </div>
        </section>

        <section className="link-detail-section">
          <h3>Sub_ID Builder</h3>
          <div className="link-detail-template">
            <code>{'{Source}'}</code>_<code>{'{Campaign}'}</code>_<code>{'{Content}'}</code>_<code>{'{Placement}'}</code>
          </div>
          <div className="link-detail-builder-grid">
            <Input aria-label="Kênh nguồn Sub_ID" placeholder="Kênh nguồn" value={source} onChange={(event) => setSource(event.target.value)} />
            <Input aria-label="Chiến dịch Sub_ID" placeholder="Chiến dịch" value={campaign} onChange={(event) => setCampaign(event.target.value)} />
            <Input aria-label="Bài viết hoặc nội dung Sub_ID" placeholder="Bài viết / nội dung" value={contentId} onChange={(event) => setContentId(event.target.value)} />
            <Select
              aria-label="Vị trí đặt link Sub_ID"
              value={placement}
              onChange={setPlacement}
              options={[...new Set([placement, 'bio', 'post'])].map((value) => ({
                value,
                label: `Vị trí: ${value}`,
              }))}
            />
          </div>
          <div className="link-detail-preview">
            <Text>Xem trước:</Text><code>{previewSubId}{addSuffix ? '_01' : ''}</code>
          </div>
          <div className="link-detail-switch-row">
            <span>Tự thêm hậu tố nếu trùng</span>
            <Switch size="small" checked={addSuffix} onChange={setAddSuffix} />
          </div>
          <div className="link-detail-switch-row">
            <span>Chuyển chữ thường, bỏ dấu</span>
            <Switch size="small" checked={normalizeText} onChange={setNormalizeText} />
          </div>
          <Text className="link-detail-note">Kiểm tra trùng: 1.420 Sub_ID, không có bản trùng.</Text>
        </section>

        <section className="link-detail-section">
          <h3>Nội dung đã gắn link (3)</h3>
          <div className="link-detail-content-list">
            {contentItems.map((item) => (
              <div className="link-detail-content-item" key={item.name}>
                <span className="link-detail-content-thumb" style={{ backgroundColor: item.color }} aria-hidden="true" />
                <div>
                  <Text strong>{item.name}</Text>
                  <Text className="link-muted">{item.description}</Text>
                </div>
                <Tag bordered={false} className={`link-detail-content-status ${item.tone}`}>{item.status}</Tag>
              </div>
            ))}
          </div>
        </section>

        <section className="link-detail-section link-detail-history">
          <h3>Lịch sử biến động sản phẩm</h3>
          <div className="link-detail-timeline">
            <div><i className="danger" /><strong>27/11 · Hoa hồng Xtra được cập nhật</strong><span>Link đang nhận {entry.commission}% hoa hồng + {entry.xtra}% Xtra</span></div>
            <div><i className="warning" /><strong>24/11 · Giá sản phẩm {formatCurrency(entry.price)}</strong><span>Click tăng 18% so với kỳ trước</span></div>
            <div><i className="warning" /><strong>20/11 · Kiểm tra trạng thái sản phẩm</strong><span>Link sản phẩm hoạt động bình thường</span></div>
            <div><i className="success" /><strong>15/11 · Tạo link bằng Gen hàng loạt</strong><span>Từ nhóm deal “Dụng cụ làm vườn”</span></div>
          </div>
        </section>
      </div>
    </Drawer>
  )
}
