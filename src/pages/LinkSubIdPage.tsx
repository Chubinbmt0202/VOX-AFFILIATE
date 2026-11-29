import './LinkSubIdPage.css'
import { useMemo, useState } from 'react'
import {
  App as AntdApp,
  Button,
  Card,
  Checkbox,
  Drawer,
  Input,
  Modal,
  Pagination,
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

const { Text, Title } = Typography

type LinkStatus = 'active' | 'ending' | 'expired' | 'error' | 'paused'
type LinkFilter = 'all' | LinkStatus

interface LinkEntry {
  key: string
  product: string
  productId: string
  category: string
  subIds: [string, string, string]
  productUrl: string
  shortUrl: string
  platform: 'TikTok' | 'Reels' | 'Shorts' | 'Threads'
  account: string
  commission: number
  xtra: number
  price: number
  clicks: number
  orders: number
  conversionRate: number
  commissionEarned: number
  status: LinkStatus
  statusNote: string
}

const initialEntries: LinkEntry[] = [
  {
    key: 'link-1',
    product: 'Kéo cắt cành inox',
    productId: 'SP-10482',
    category: 'Shopee',
    subIds: ['tiktok_n63', 'n63', 'vd118'],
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
    subIds: ['reels_n67', 'n67', 'vd844'],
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
    subIds: ['shorts_n65', 'n65', 'vd891'],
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
    subIds: ['threads_n21', 'n21', 'post27'],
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
    subIds: ['tiktok_n61', 'n61', 'vd128'],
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
    subIds: ['shorts_n65', 'n65', 'vd857'],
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
    subIds: ['tiktok_n63', 'n63', 'vd122'],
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
    subIds: ['threads_n68', 'n68', 'post31'],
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

export function LinkSubIdPage() {
  const { message, modal } = AntdApp.useApp()
  const [entries, setEntries] = useState(initialEntries)
  const [filter, setFilter] = useState<LinkFilter>('all')
  const [search, setSearch] = useState('')
  const [platformFilter, setPlatformFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [groupFilter, setGroupFilter] = useState('all')
  const [commissionFilter, setCommissionFilter] = useState('all')
  const [sortBy, setSortBy] = useState('commission')
  const [selectedKeys, setSelectedKeys] = useState<string[]>(['link-1', 'link-2'])
  const [currentPage, setCurrentPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [draft, setDraft] = useState<LinkDraft>(emptyDraft)
  const [detailEntry, setDetailEntry] = useState<LinkEntry | null>(null)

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
      'Sản phẩm,Sub_ID 1,Sub_ID 2,Sub_ID 3,Link rút gọn,Kênh,Tài khoản,Hoa hồng (%),Click,Đơn hàng,CR (%),Hoa hồng tạm tính,Trạng thái'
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

  const openCreateModal = () => {
    setEditingKey(null)
    setDraft(emptyDraft)
    setIsModalOpen(true)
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
      .filter(Boolean)
    if (subIds.length > 3) {
      message.warning('Tối đa 3 Sub_ID cho mỗi link')
      return
    }

    if (editingKey) {
      setEntries((current) =>
        current.map((entry) =>
          entry.key === editingKey
            ? {
                ...entry,
                product: draft.product.trim(),
                productUrl: draft.productUrl.trim(),
                shortUrl: draft.shortUrl.trim() || entry.shortUrl,
                subIds: [
                  subIds[0] ?? '',
                  subIds[1] ?? '',
                  subIds[2] ?? '',
                ],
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
        subIds: [
          subIds[0] ?? '',
          subIds[1] ?? '',
          subIds[2] ?? '',
        ],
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
      width: 176,
      render: (_, entry) => (
        <div className="link-product-cell">
          <span className="link-product-thumb" aria-hidden="true">
            {entry.product.charAt(0)}
          </span>
          <div className="link-product-copy">
            <Text className="link-product-name" ellipsis title={entry.product}>
              {entry.product}
            </Text>
            <Text className="link-muted">{entry.productId} · {entry.category}</Text>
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
            <Text key={`${entry.key}-sub-${index}`} className="link-subid-line">
              <span>sub{index + 1}</span>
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
      title: 'LINK SẢN PHẨM / RÚT GỌN',
      key: 'short-link',
      width: 132,
      render: (_, entry) => (
        <div className="link-url-cell">
          <Text ellipsis title={entry.productUrl}>{entry.productUrl}</Text>
          <a
            href={`https://${entry.shortUrl}`}
            onClick={(event) => {
              event.preventDefault()
              void copyText(`https://${entry.shortUrl}`, 'Đã sao chép link rút gọn')
            }}
          >
            {entry.shortUrl}
          </a>
          <Button
            type="link"
            size="small"
            icon={<CopyOutlined />}
            onClick={() => void copyText(`https://${entry.shortUrl}`, 'Đã sao chép link')}
          >
            Copy link
          </Button>
        </div>
      ),
    },
    {
      title: 'KÊNH & TÀI KHOẢN',
      key: 'account',
      width: 108,
      render: (_, entry) => (
        <div className="link-account-cell">
          <Tag bordered={false} className={`link-platform-tag link-platform-${entry.platform.toLowerCase()}`}>
            {entry.platform}
          </Tag>
          <Text className="link-muted">{entry.account}</Text>
        </div>
      ),
    },
    {
      title: 'HOA HỒNG & GIÁ',
      key: 'commission',
      width: 106,
      render: (_, entry) => (
        <div className="link-commission-cell">
          <Text strong>{entry.commission}% <Tag bordered={false}>+{entry.xtra}% Xtra</Tag></Text>
          <Text className="link-muted">Giá {formatCurrency(entry.price)}</Text>
        </div>
      ),
    },
    {
      title: 'HIỆU SUẤT',
      key: 'performance',
      width: 123,
      render: (_, entry) => (
        <div className="link-performance-cell">
          <Text strong>{formatNumber(entry.clicks)} click → {entry.orders} đơn</Text>
          <Text className="link-muted">CR {entry.conversionRate}% · HH {formatCurrency(entry.commissionEarned)}</Text>
        </div>
      ),
    },
    {
      title: 'TRẠNG THÁI',
      key: 'status',
      width: 120,
      render: (_, entry) => (
        <div className="link-status-cell">
          <Tag bordered={false} className={`link-status-tag link-status-${entry.status}`}>
            {statusLabels[entry.status]}
          </Tag>
          <Text className="link-muted">{entry.statusNote}</Text>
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
          <Button size="small" onClick={() => message.info(`Đang tạo Render AI cho ${entry.product}`)}>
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
    status === 'all' ? 1420 : status === 'active' ? 1284 : status === 'ending' ? 18 : status === 'expired' ? 9 : status === 'error' ? 109 : 0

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
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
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
          <Table<LinkEntry>
            rowKey="key"
            columns={columns}
            dataSource={filteredEntries}
            pagination={false}
            scroll={{ x: 1120 }}
            size="small"
            rowClassName={(entry) =>
              selectedKeys.includes(entry.key) ? 'link-subid-row link-subid-row-selected' : 'link-subid-row'
            }
          />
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
            <span>Sub_ID (tối đa 3, phân cách bằng dấu phẩy)</span>
            <Input
              value={draft.subIds}
              onChange={(event) => setDraft((current) => ({ ...current, subIds: event.target.value }))}
              placeholder="tiktok_n01, n01, vd001"
            />
          </label>
        </div>
      </Modal>

      {detailEntry && (
        <LinkDetailDrawer
          key={detailEntry.key}
          entry={detailEntry}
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
  onClose: () => void
  onCopy: (value: string) => void
  onToggleStatus: () => void
}

const hourlyClicks = [5, 3, 3, 3, 4, 7, 12, 17, 18, 15, 13, 17, 21, 18, 14, 17, 21, 29, 42, 52, 48, 32, 19, 10]

function LinkDetailDrawer({
  entry,
  onClose,
  onCopy,
  onToggleStatus,
}: LinkDetailDrawerProps) {
  const { message } = AntdApp.useApp()
  const [campaign, setCampaign] = useState(() =>
    entry.product
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, ''),
  )
  const [dateFormat, setDateFormat] = useState('ddMMyy')
  const [addSuffix, setAddSuffix] = useState(true)
  const [normalizeText, setNormalizeText] = useState(true)
  const [platform, setPlatform] = useState(entry.platform.toLowerCase())
  const [accountId, setAccountId] = useState(entry.subIds[1] || 'n03')
  const normalizedCampaign = normalizeText
    ? campaign
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, '_')
    : campaign
  const previewSubId = [
    platform,
    accountId,
    normalizedCampaign,
    dateFormat === 'ddMMyy' ? '281126' : '2026-11-28',
  ].join('_')

  const subIdLabels = ['kênh', 'nick', 'video']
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
          <Button icon={<RobotOutlined />} onClick={() => message.info(`Đang đưa ${entry.product} vào hàng đợi Render AI`)}>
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
            <a href={`https://${entry.shortUrl}`} onClick={(event) => {
              event.preventDefault()
              onCopy(`https://${entry.shortUrl}`)
            }}>
              {entry.shortUrl}
            </a>
            <Button size="small" icon={<CopyOutlined />} onClick={() => onCopy(`https://${entry.shortUrl}`)}>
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
            <code>{'{Platform}'}</code>_<code>{'{AccountID}'}</code>_<code>{'{Campaign}'}</code>_<code>{'{Date}'}</code>
          </div>
          <div className="link-detail-builder-grid">
            <Select
              aria-label="Platform Sub_ID"
              value={platform}
              onChange={setPlatform}
              options={['tiktok', 'reels', 'shorts', 'threads'].map((value) => ({ value, label: `Platform: ${value}` }))}
            />
            <Select
              aria-label="AccountID Sub_ID"
              value={accountId}
              onChange={setAccountId}
              options={[accountId, 'n03', 'n01', 'n07'].filter((value, index, values) => values.indexOf(value) === index).map((value) => ({ value, label: `AccountID: ${value}` }))}
            />
            <Input aria-label="Campaign Sub_ID" value={campaign} onChange={(event) => setCampaign(event.target.value)} />
            <Select
              aria-label="Định dạng ngày Sub_ID"
              value={dateFormat}
              onChange={setDateFormat}
              options={[
                { value: 'ddMMyy', label: 'Date: ddMMyy' },
                { value: 'yyyy-MM-dd', label: 'Date: yyyy-MM-dd' },
              ]}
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
