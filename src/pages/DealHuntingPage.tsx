import { useState } from 'react'
import {
  Button,
  Checkbox,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd'
import type { TableColumnsType } from 'antd'
import {
  CopyOutlined,
  LinkOutlined,
  ReloadOutlined,
  SyncOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import { DEAL_PRODUCTS } from '../constants/dealHunting'
import type { DealProduct } from '../constants/dealHunting'

const { Text } = Typography

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(value)

function miniSparkline(color = '#22c55e') {
  return (
    <svg width="56" height="18" viewBox="0 0 56 18" aria-hidden="true">
      <polyline
        points="1,14 8,12 15,13 22,8 29,10 36,5 43,7 50,3 55,4"
        fill="none"
        stroke={color}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ProductThumbnail({ record }: { record: DealProduct }) {
  const backgrounds = [
    'linear-gradient(145deg,#334155,#7c3aed)',
    'linear-gradient(145deg,#0ea5e9,#fb7185)',
    'linear-gradient(145deg,#1e293b,#38bdf8)',
    'linear-gradient(145deg,#111827,#ec4899)',
    'linear-gradient(145deg,#475569,#14b8a6)',
  ]

  return (
    <div
      style={{
        width: 44,
        height: 44,
        borderRadius: 5,
        background: backgrounds[Number(record.key) - 1] ?? backgrounds[0],
        border: '1px solid #dbe3ea',
        display: 'grid',
        placeItems: 'center',
        color: '#fff',
        fontSize: 22,
        boxShadow: 'inset 0 0 12px rgba(255,255,255,.12)',
      }}
    >
      {record.isObsidian ? '◆' : '●'}
    </div>
  )
}

export function DealHuntingPage() {
  const [dealFilter, setDealFilter] = useState('all')
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])

  const columns: TableColumnsType<DealProduct> = [
    {
      title: '',
      key: 'checkbox',
      width: 46,
      align: 'center',
      render: (_, record) => (
        <Checkbox
          checked={selectedRowKeys.includes(record.key)}
          onChange={(event) => {
            setSelectedRowKeys((current) =>
              event.target.checked
                ? [...current, record.key]
                : current.filter((key) => key !== record.key),
            )
          }}
        />
      ),
    },
    {
      title: 'SẢN PHẨM & GIAN HÀNG',
      dataIndex: 'name',
      key: 'product',
      width: 310,
      render: (_, record) => (
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
          <ProductThumbnail record={record} />
          <div style={{ minWidth: 0, paddingTop: 1 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                maxWidth: 250,
              }}
            >
              {record.isObsidian && (
                <Tag
                  style={{
                    margin: 0,
                    height: 16,
                    lineHeight: '14px',
                    border: 0,
                    borderRadius: 2,
                    paddingInline: 5,
                    background: '#ff5e1a',
                    color: '#fff',
                    fontSize: 10,
                    fontWeight: 800,
                  }}
                >
                  OBS
                </Tag>
              )}
              <Text
                ellipsis
                style={{ maxWidth: 220, color: '#1e293b', fontSize: 13, fontWeight: 700 }}
              >
                {record.name}
              </Text>
            </div>
            <Text ellipsis style={{ display: 'block', maxWidth: 250, color: '#64748b', fontSize: 12 }}>
              {record.store}
              {record.storeVerified && (
                <span style={{ color: '#ff5e1a', marginLeft: 4 }}>✓</span>
              )}
            </Text>
            <div style={{ display: 'flex', gap: 3, marginTop: 4 }}>
              {record.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  style={{
                    background: '#eef2f6',
                    color: '#64748b',
                    borderRadius: 2,
                    padding: '1px 4px',
                    fontSize: 10,
                    lineHeight: '14px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'GIÁ BÁN & GIẢM',
      key: 'price',
      width: 126,
      render: (_, record) => (
        <div>
          <Text style={{ display: 'block', color: '#0f172a', fontSize: 13, fontWeight: 700 }}>
            {formatCurrency(record.price).replace(' ₫', '₫')}
          </Text>
          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>
            <span style={{ textDecoration: 'line-through' }}>
              {formatCurrency(record.originalPrice).replace(' ₫', '₫')}
            </span>
            <span style={{ color: '#ef4444', fontWeight: 700, marginLeft: 5 }}>
              -{record.discountPct}%
            </span>
          </div>
          <Text type="secondary" style={{ display: 'block', fontSize: 10, marginTop: 3 }}>
            Shopee live: 3 giờ
          </Text>
        </div>
      ),
    },
    {
      title: 'CƠ CẤU HOA HỒNG XTRA',
      key: 'commission',
      width: 210,
      render: (_, record) => (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ color: '#0f172a', fontSize: 13, fontWeight: 800 }}>
              {record.commissionTotal}%
            </span>
            <span style={{ color: '#22c55e', fontSize: 11 }}>
              ({record.commissionBase}% + {record.commissionXtra}%)
            </span>
          </div>
          <div style={{ position: 'relative', height: 24, marginTop: 2 }}>
            <div
              style={{
                height: 4,
                borderRadius: 2,
                background: '#e6edf0',
                marginTop: 7,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: '72%',
                  height: '100%',
                  background: 'linear-gradient(90deg,#22c55e,#fb923c)',
                }}
              />
            </div>
            {miniSparkline()}
          </div>
          <Text type="secondary" style={{ display: 'block', fontSize: 10, marginTop: 1 }}>
            Xtra <span style={{ color: '#ef4444' }}>+{formatCurrency(record.commissionTotalXtra).replace(' ₫', '₫')}</span>
          </Text>
        </div>
      ),
    },
    {
      title: 'TỐC ĐỘ BÁN & KHO',
      key: 'sales',
      width: 148,
      render: (_, record) => (
        <div>
          <Text style={{ display: 'block', fontSize: 13, color: '#0f172a', fontWeight: 700 }}>
            <span style={{ color: '#ef4444' }}>◆</span> {record.salesPerDay}/ngày / 24h
          </Text>
          <div style={{ marginTop: 8, display: 'flex', alignItems: 'flex-end', height: 18 }}>
            <div
              style={{
                width: 62,
                height: 5,
                background: '#fde68a',
                borderRadius: 2,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${Math.round((record.stock / record.stockMax) * 100)}%`,
                  height: '100%',
                  background: record.stockStatus === 'hot' ? '#ef4444' : '#fb923c',
                }}
              />
            </div>
            <Text type="secondary" style={{ fontSize: 10, marginLeft: 5, lineHeight: 1 }}>
              Kho {record.stock}
            </Text>
          </div>
          <Text type="secondary" style={{ display: 'block', fontSize: 10, marginTop: 5 }}>
            vtex 97%
          </Text>
        </div>
      ),
    },
    {
      title: 'CHẤT LƯỢNG',
      key: 'quality',
      width: 116,
      render: (_, record) => (
        <div>
          <Text style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>★ {record.rating}</Text>
          <Text type="secondary" style={{ fontSize: 10, marginLeft: 3 }}>
            ({record.ratingCount / 1000}k)
          </Text>
          <Text type="secondary" style={{ display: 'block', fontSize: 10 }}>
            {record.ratingTrend === 0
              ? 'Đánh giá ổn định'
              : record.ratingTrend > 0
                ? `↑ ${record.ratingTrend}%`
                : `${record.ratingTrend}%`}
          </Text>
          <Text type="secondary" style={{ display: 'block', fontSize: 10, marginTop: 4 }}>
            Conv {record.convRate}%<br />
            Trả hàng {record.returnRate}%
          </Text>
        </div>
      ),
    },
    {
      title: 'THAO TÁC NHANH',
      key: 'actions',
      width: 118,
      fixed: 'right',
      align: 'right',
      render: () => (
        <Space size={4}>
          <Button
            size="small"
            type="primary"
            icon={<LinkOutlined />}
            style={{ height: 30, borderRadius: 3, fontSize: 12, fontWeight: 700, paddingInline: 8 }}
          >
            Lấy Link
          </Button>
          <Button size="small" icon={<CopyOutlined />} style={{ height: 28, width: 28, padding: 0 }} />
          <Button size="small" style={{ height: 28, width: 28, padding: 0, color: '#94a3b8' }}>⋮</Button>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <Space size={8}>
          <Button icon={<SyncOutlined />} style={{ height: 34, fontSize: 13 }}>
            Quét Deal Mới (Force Sync)
          </Button>
          <Button type="primary" icon={<ThunderboltOutlined />} style={{ height: 34, fontSize: 13, fontWeight: 700 }}>
            Tạo Chiến Dịch Nhanh
          </Button>
        </Space>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, minmax(150px, 1fr))',
          gap: 8,
          marginBottom: 10,
        }}
      >
        {[
          { label: 'DEAL XTRA ĐANG SĂN', value: '1,428', sub: 'SKU (+15%)', badge: '+18.4%', footer: 'Báo sát mức hoa hồng độc quyền', dot: '▼' },
          { label: 'HOA HỒNG XTRA ĐỊNH', value: '32.5%', sub: '· 25.0% Xtra)', badge: '+24.1%', footer: '18 hôm · 18.5%', dot: '◆' },
          { label: 'MAX RECORD', value: '——', sub: '', badge: '', footer: '', dot: '' },
          { label: 'GMV ƯỚC TÍNH / NGÀY', value: '248.5M', sub: '₫', badge: '24H VELOCITY', footer: 'Hoa hồng dự kiến · 44.8M đ', dot: '↗' },
          { label: 'CẢNH BÁO CẤT HOA HỒNG', value: '3 SKU', sub: 'giảm trong 2h', badge: '', footer: 'Bị hạ từ 25% → 7%', dot: '◇' },
        ].map((card, index) => (
          <div
            key={card.label}
            style={{
              height: 94,
              background: '#fff',
              border: '1px solid #edf0f3',
              borderRadius: 5,
              padding: '9px 10px',
              boxShadow: '0 1px 3px rgba(15,23,42,.025)',
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: '#64748b', fontSize: 10, fontWeight: 800, letterSpacing: 0.45 }}>
                {card.label}
              </Text>
              {card.badge && (
                <span
                  style={{
                    background: index === 0 ? '#dcfce7' : '#f1f5f9',
                    color: index === 0 ? '#16a34a' : '#64748b',
                    borderRadius: 10,
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '1px 5px',
                  }}
                >
                  {card.badge}
                </span>
              )}
            </div>
            <div style={{ marginTop: 6, display: 'flex', alignItems: 'baseline', gap: 4 }}>
              <span style={{ color: '#0f172a', fontSize: 20, lineHeight: 1, fontWeight: 800 }}>{card.value}</span>
              {card.sub && <span style={{ color: '#64748b', fontSize: 10 }}>{card.sub}</span>}
            </div>
            {card.footer && (
              <div
                style={{
                  position: 'absolute',
                  left: 10,
                  right: 10,
                  bottom: 7,
                  display: 'flex',
                  justifyContent: 'space-between',
                  color: '#64748b',
                  fontSize: 10,
                  borderTop: '1px solid #f1f5f9',
                  paddingTop: 5,
                }}
              >
                <span>{card.footer}</span>
                {index === 0 && <span style={{ color: '#3b82f6' }}>◆</span>}
                {index === 1 && miniSparkline()}
                {index === 3 && <span style={{ color: '#ef4444' }}>↗</span>}
                {index === 4 && <span style={{ color: '#ef4444' }}>Theo Link ·</span>}
              </div>
            )}
          </div>
        ))}
      </div>

      <div
        style={{
          background: '#fff',
          border: '1px solid #edf0f3',
          borderRadius: 5,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: 42,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 10px',
            borderBottom: '1px solid #edf0f3',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: '#94a3b8', fontSize: 12 }}>▥</span>
            <Text style={{ fontSize: 12 }}>Tìm tên sản phẩm Shopee SKU, link gốc Shopee, Shop Mall/Preferred, hình...</Text>
            <span
              style={{
                height: 18,
                borderRight: '1px solid #e2e8f0',
                marginLeft: 4,
              }}
            />
          </div>
          <Space size={5}>
            <Select size="small" value="hot" style={{ width: 112 }} options={[{ value: 'hot', label: 'Tất cả ngành hàng' }]} />
            <Select size="small" value="20" style={{ width: 118 }} options={[{ value: '20', label: '-20% (Hot Spike)' }]} />
            <Select size="small" value="mall" style={{ width: 138 }} options={[{ value: 'mall', label: 'Shopee Mall & Yêu thích' }]} />
            <Button size="small" icon={<ReloadOutlined />} style={{ height: 24, width: 28, padding: 0 }} />
            <Button size="small" style={{ height: 26, fontSize: 11 }}>Bộ Lọc Nâng Cao</Button>
          </Space>
        </div>

        <div
          style={{
            height: 39,
            display: 'flex',
            alignItems: 'center',
            padding: '0 10px',
            borderBottom: '1px solid #edf0f3',
            gap: 8,
          }}
        >
          <Button
            type={dealFilter === 'all' ? 'primary' : 'default'}
            size="small"
            style={{ height: 30, borderRadius: 3, fontWeight: 700, fontSize: 12 }}
            onClick={() => setDealFilter('all')}
          >
            Tất cả Deal Xtra
          </Button>
          <Button
            size="small"
            icon={<span>🔥</span>}
            style={{ height: 30, borderRadius: 3, fontSize: 12 }}
            onClick={() => setDealFilter('flash')}
          >
            Sắp Cháy Hàng (Flash Rush)
          </Button>
          <Tag color="orange" style={{ margin: 0, height: 30, lineHeight: '28px', borderRadius: 3, fontSize: 12 }}>
            📈 Hoa Hồng Đột Biến (&gt;25%)
          </Tag>
        </div>

        <div
          style={{
            height: 34,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 10px',
            color: '#64748b',
            fontSize: 11,
          }}
        >
          <Checkbox
            checked={selectedRowKeys.length === DEAL_PRODUCTS.length}
            onChange={(event) =>
              setSelectedRowKeys(event.target.checked ? DEAL_PRODUCTS.map((item) => item.key) : [])
            }
          >
            Chọn toàn bộ (5 / 1,428 sản phẩm trên)
          </Checkbox>
          <Text type="secondary" style={{ fontSize: 11 }}>⌖ Xuất File CSV / Sub_ID</Text>
        </div>

        <Table<DealProduct>
          rowKey="key"
          columns={columns}
          dataSource={DEAL_PRODUCTS}
          pagination={false}
          scroll={{ x: 1050 }}
          size="small"
          style={{ borderTop: '1px solid #edf0f3' }}
          rowClassName={() => 'deal-hunting-row'}
        />

        <div
          style={{
            height: 38,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 10px',
            borderTop: '1px solid #edf0f3',
          }}
        >
          <Text type="secondary" style={{ fontSize: 11 }}>Hiển thị 1 - 5 · Dữ liệu cập nhật 14s</Text>
          <Space size={5}>
            <Button size="small" disabled style={{ height: 24, minWidth: 24, paddingInline: 6 }}>‹</Button>
            <Button size="small" type="primary" style={{ height: 24, minWidth: 24, paddingInline: 6 }}>1</Button>
            <Button size="small" style={{ height: 24, minWidth: 24, paddingInline: 6 }}>2</Button>
            <Button size="small" style={{ height: 24, minWidth: 24, paddingInline: 6 }}>3</Button>
            <Text style={{ fontSize: 11 }}>...</Text>
            <Button size="small" style={{ height: 24, minWidth: 24, paddingInline: 6 }}>58</Button>
            <Button size="small" style={{ height: 24, minWidth: 24, paddingInline: 6 }}>›</Button>
          </Space>
        </div>
      </div>
    </div>
  )
}
