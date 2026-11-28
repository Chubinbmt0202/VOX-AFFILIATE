import { useState } from 'react'
import {
  App as AntdApp,
  Button,
  Card,
  Checkbox,
  Input,
  Pagination,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd'
import type { TableColumnsType } from 'antd'
import {
  CopyOutlined,
  DownloadOutlined,
  LinkOutlined,
  ReloadOutlined,
  SearchOutlined,
  ShopOutlined,
} from '@ant-design/icons'
import {
  DEAL_PRODUCTS,
  DEAL_SHOPS,
} from '../constants/dealHunting'
import type { DealProduct, DealShop } from '../constants/dealHunting'

const { Text, Title } = Typography
type ActiveTab = 'shops' | 'products'
type ShopFilter = 'all' | 'expiring' | 'high-xtra' | 'mall'

const currency = (value: number) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  })
    .format(value)
    .replace(/\s?₫/, '₫')

const percent = (value: number) =>
  `${Number.isInteger(value) ? value : value.toFixed(1)}%`

const storeTypeLabel = (type: DealShop['storeType']) =>
  type === 'mall' ? 'Mall' : type === 'preferred' ? 'Yêu thích' : 'Shop'

const avatarColors: Record<string, string> = {
  'lock-lock': '#4f46c7',
  dermcare: '#cf2457',
  'sonic-care': '#1675cb',
  baseus: '#8b2da8',
  ergomaster: '#087e8b',
  'vu-xuan-anh': '#29843c',
}

function ShopAvatar({ shop }: { shop: DealShop }) {
  return (
    <span
      className="deal-shop-avatar"
      style={{ backgroundColor: avatarColors[shop.key] ?? '#64748b' }}
      aria-hidden="true"
    >
      {shop.name.charAt(0)}
    </span>
  )
}

function ProductThumbnail({ product }: { product: DealProduct }) {
  const colors = [
    'linear-gradient(145deg,#334155,#7c3aed)',
    'linear-gradient(145deg,#0ea5e9,#fb7185)',
    'linear-gradient(145deg,#1e293b,#38bdf8)',
    'linear-gradient(145deg,#111827,#ec4899)',
    'linear-gradient(145deg,#475569,#14b8a6)',
  ]

  return (
    <span
      className="deal-product-thumbnail"
      style={{ background: colors[Number(product.key) - 1] ?? colors[0] }}
      aria-hidden="true"
    >
      {product.isObsidian ? '◆' : '●'}
    </span>
  )
}

export function DealHuntingPage() {
  const { message } = AntdApp.useApp()
  const [activeTab, setActiveTab] = useState<ActiveTab>('shops')
  const [shopFilter, setShopFilter] = useState<ShopFilter>('all')
  const [searchValue, setSearchValue] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [storeTypeFilter, setStoreTypeFilter] = useState('all')
  const [minXtraFilter, setMinXtraFilter] = useState('all')
  const [sortBy, setSortBy] = useState('xtra-desc')
  const [selectedShopKeys, setSelectedShopKeys] = useState<string[]>(
    () => DEAL_SHOPS.filter((shop) => shop.isSelected).map((shop) => shop.key),
  )
  const [selectedProductKeys, setSelectedProductKeys] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)

  const filteredShops = [...DEAL_SHOPS]
    .filter((shop) => {
      const query = searchValue.trim().toLocaleLowerCase()
      const matchesSearch =
        !query ||
        shop.name.toLocaleLowerCase().includes(query) ||
        shop.category.toLocaleLowerCase().includes(query)
      const matchesCategory =
        categoryFilter === 'all' || shop.category === categoryFilter
      const matchesStore =
        storeTypeFilter === 'all' || shop.storeType === storeTypeFilter
      const matchesXtra =
        minXtraFilter === 'all' ||
        shop.commissionTotal >= Number(minXtraFilter)
      const matchesQuickFilter =
        shopFilter === 'all' ||
        (shopFilter === 'expiring' && shop.daysRemaining <= 3) ||
        (shopFilter === 'high-xtra' && shop.commissionTotal > 20) ||
        (shopFilter === 'mall' && shop.storeType === 'mall')

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStore &&
        matchesXtra &&
        matchesQuickFilter
      )
    })
    .sort((left, right) => {
      if (sortBy === 'xtra-asc') {
        return left.commissionTotal - right.commissionTotal
      }
      if (sortBy === 'expiry') {
        return left.daysRemaining - right.daysRemaining
      }
      return right.commissionTotal - left.commissionTotal
    })

  const filteredProducts = DEAL_PRODUCTS.filter((product) => {
    const query = searchValue.trim().toLocaleLowerCase()
    const matchesSearch =
      !query ||
      product.name.toLocaleLowerCase().includes(query) ||
      product.store.toLocaleLowerCase().includes(query)
    const matchesXtra =
      minXtraFilter === 'all' ||
      product.commissionTotal >= Number(minXtraFilter)
    const matchesStore =
      storeTypeFilter === 'all' ||
      (storeTypeFilter === 'mall' && product.storeType === 'mall') ||
      (storeTypeFilter === 'preferred' && product.storeType === 'preferred') ||
      (storeTypeFilter === 'normal' && product.storeType === 'normal')

    return matchesSearch && matchesXtra && matchesStore
  })
  const activeRowsCount =
    activeTab === 'shops' ? filteredShops.length : filteredProducts.length
  const totalRecords = activeTab === 'shops' ? 312 : 1428

  const visibleShopKeys = filteredShops.map((shop) => shop.key)
  const allVisibleShopsSelected =
    visibleShopKeys.length > 0 &&
    visibleShopKeys.every((key) => selectedShopKeys.includes(key))
  const visibleProductKeys = filteredProducts.map((product) => product.key)
  const allVisibleProductsSelected =
    visibleProductKeys.length > 0 &&
    visibleProductKeys.every((key) => selectedProductKeys.includes(key))

  const toggleShopSelection = (key: string, checked: boolean) => {
    setSelectedShopKeys((current) =>
      checked ? [...new Set([...current, key])] : current.filter((item) => item !== key),
    )
  }

  const toggleProductSelection = (key: string, checked: boolean) => {
    setSelectedProductKeys((current) =>
      checked ? [...new Set([...current, key])] : current.filter((item) => item !== key),
    )
  }

  const handleExport = () => {
    const header =
      activeTab === 'shops'
        ? 'Gian hàng,Loại shop,Hoa hồng Xtra (%),Còn hiệu lực (ngày),Đánh giá,Sản phẩm'
        : 'Sản phẩm,Gian hàng,Giá bán,Hoa hồng Xtra (%),Giảm giá (%)'
    const rows =
      activeTab === 'shops'
        ? filteredShops.map((shop) =>
            [
              shop.name,
              storeTypeLabel(shop.storeType),
              shop.commissionTotal,
              shop.daysRemaining,
              shop.rating,
              shop.productCount,
            ]
              .map((value) => `"${String(value).replaceAll('"', '""')}"`)
              .join(','),
          )
        : filteredProducts.map((product) =>
            [
              product.name,
              product.store,
              product.price,
              product.commissionTotal,
              product.discountPct,
            ]
              .map((value) => `"${String(value).replaceAll('"', '""')}"`)
              .join(','),
          )
    const csv = [header, ...rows].join('\r\n')
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = 'hoa-hong-shopee.csv'
    link.click()
    URL.revokeObjectURL(url)
    message.success('Đã xuất danh sách gian hàng ra CSV')
  }

  const handleCopyLink = async (shop: DealShop) => {
    try {
      await navigator.clipboard.writeText(`https://shopee.vn/${shop.key}`)
      message.success(`Đã sao chép link ${shop.name}`)
    } catch {
      message.warning('Không thể truy cập clipboard trên trình duyệt này')
    }
  }

  const shopColumns: TableColumnsType<DealShop> = [
    {
      title: (
        <Checkbox
          checked={allVisibleShopsSelected}
          indeterminate={
            selectedShopKeys.length > 0 && !allVisibleShopsSelected
          }
          onChange={(event) =>
            setSelectedShopKeys((current) =>
              event.target.checked
                ? [...new Set([...current, ...visibleShopKeys])]
                : current.filter((key) => !visibleShopKeys.includes(key)),
            )
          }
          aria-label="Chọn tất cả gian hàng"
        />
      ),
      key: 'select',
      width: 42,
      align: 'center',
      render: (_, shop) => (
        <Checkbox
          checked={selectedShopKeys.includes(shop.key)}
          onChange={(event) =>
            toggleShopSelection(shop.key, event.target.checked)
          }
          aria-label={`Chọn ${shop.name}`}
        />
      ),
    },
    {
      title: 'GIAN HÀNG',
      key: 'shop',
      width: 255,
      render: (_, shop) => (
        <div className="deal-shop-cell">
          <ShopAvatar shop={shop} />
          <div className="deal-shop-copy">
            <div className="deal-shop-name-line">
              <Tag
                className={`deal-store-tag deal-store-tag-${shop.storeType}`}
                bordered={false}
              >
                {storeTypeLabel(shop.storeType)}
              </Tag>
              <Text className="deal-shop-name" ellipsis title={shop.name}>
                {shop.name}
              </Text>
            </div>
            <Text className="deal-shop-category" ellipsis>
              {shop.category} <span className="deal-verified-mark">✓</span>
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: 'CƠ CẤU HOA HỒNG XTRA',
      key: 'commission',
      width: 230,
      render: (_, shop) => {
        const baseWidth = (shop.commissionBase / shop.commissionTotal) * 100
        return (
          <div className="deal-commission-cell">
            <div className="deal-commission-title">
              <Text strong>{percent(shop.commissionTotal)}</Text>
              <Text className="deal-commission-components">
                (Shopee {percent(shop.commissionBase)} + Shop{' '}
                {percent(shop.commissionShopXtra)})
              </Text>
            </div>
            <div
              className="deal-commission-bar"
              aria-label={`Hoa hồng nền ${percent(shop.commissionBase)}, hoa hồng shop ${percent(shop.commissionShopXtra)}`}
            >
              <span
                className="deal-commission-base"
                style={{ width: `${baseWidth}%` }}
              />
              <span
                className="deal-commission-shop"
                style={{ width: `${100 - baseWidth}%` }}
              />
            </div>
            <Text className="deal-commission-caption">
              Shop trả thêm +{percent(shop.commissionShopXtra)}
            </Text>
          </div>
        )
      },
    },
    {
      title: 'THỜI GIAN ÁP DỤNG',
      key: 'period',
      width: 140,
      render: (_, shop) => (
        <div className="deal-period-cell">
          <Text className={shop.daysRemaining <= 3 ? 'deal-expiring' : ''}>
            Còn {shop.daysRemaining} ngày
          </Text>
          <Text className="deal-period-dates">{shop.activePeriod}</Text>
        </div>
      ),
    },
    {
      title: 'CHẤT LƯỢNG SHOP',
      key: 'quality',
      width: 160,
      render: (_, shop) => (
        <div className="deal-quality-cell">
          <Text strong>★ {shop.rating}</Text>
          <Text className="deal-secondary-line">
            {shop.followers} người theo dõi
          </Text>
          <Text className="deal-secondary-line">Phản hồi chat 98%</Text>
        </div>
      ),
    },
    {
      title: 'SẢN PHẨM',
      key: 'products',
      width: 95,
      align: 'center',
      render: (_, shop) => (
        <div className="deal-products-cell">
          <Text strong>{shop.productCount}</Text>
          <Button
            type="link"
            size="small"
            onClick={() => {
              setActiveTab('products')
              setSearchValue(shop.name)
              setCurrentPage(1)
            }}
          >
            Xem sản phẩm
          </Button>
        </div>
      ),
    },
    {
      title: 'THAO TÁC NHANH',
      key: 'actions',
      width: 125,
      fixed: 'right',
      render: (_, shop) => (
        <Space size={5}>
          <Button
            className="deal-link-button"
            type="primary"
            size="small"
            icon={<LinkOutlined />}
            onClick={() => message.info(`Đang tạo link cho ${shop.name}`)}
          >
            Lấy link
          </Button>
          <Button
            size="small"
            icon={<CopyOutlined />}
            aria-label={`Sao chép link ${shop.name}`}
            onClick={() => void handleCopyLink(shop)}
          />
        </Space>
      ),
    },
  ]

  const productColumns: TableColumnsType<DealProduct> = [
    {
      title: (
        <Checkbox
          checked={allVisibleProductsSelected}
          indeterminate={
            selectedProductKeys.length > 0 && !allVisibleProductsSelected
          }
          onChange={(event) =>
            setSelectedProductKeys((current) =>
              event.target.checked
                ? [...new Set([...current, ...visibleProductKeys])]
                : current.filter((key) => !visibleProductKeys.includes(key)),
            )
          }
          aria-label="Chọn tất cả sản phẩm"
        />
      ),
      key: 'select',
      width: 42,
      align: 'center',
      render: (_, product) => (
        <Checkbox
          checked={selectedProductKeys.includes(product.key)}
          onChange={(event) =>
            toggleProductSelection(product.key, event.target.checked)
          }
          aria-label={`Chọn ${product.name}`}
        />
      ),
    },
    {
      title: 'SẢN PHẨM & GIAN HÀNG',
      key: 'product',
      width: 320,
      render: (_, product) => (
        <div className="deal-product-cell">
          <ProductThumbnail product={product} />
          <div className="deal-shop-copy">
            <Text className="deal-shop-name" ellipsis title={product.name}>
              {product.name}
            </Text>
            <Text className="deal-shop-category" ellipsis>
              {product.store}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: 'GIÁ BÁN',
      key: 'price',
      width: 135,
      render: (_, product) => (
        <div className="deal-period-cell">
          <Text strong>{currency(product.price)}</Text>
          <Text className="deal-period-dates">
            <s>{currency(product.originalPrice)}</s> · -{product.discountPct}%
          </Text>
        </div>
      ),
    },
    {
      title: 'HOA HỒNG XTRA',
      key: 'commission',
      width: 220,
      render: (_, product) => (
        <div className="deal-commission-cell">
          <div className="deal-commission-title">
            <Text strong>{percent(product.commissionTotal)}</Text>
            <Text className="deal-commission-components">
              (Shopee {percent(product.commissionBase)} + Shop{' '}
              {percent(product.commissionXtra)})
            </Text>
          </div>
          <div className="deal-commission-bar">
            <span className="deal-commission-base" style={{ width: '40%' }} />
            <span className="deal-commission-shop" style={{ width: '60%' }} />
          </div>
        </div>
      ),
    },
    {
      title: 'BÁN / NGÀY',
      key: 'sales',
      dataIndex: 'salesPerDay',
      width: 105,
      render: (sales: number) => <Text strong>{sales.toLocaleString('vi-VN')}</Text>,
    },
    {
      title: 'ĐÁNH GIÁ',
      key: 'rating',
      dataIndex: 'rating',
      width: 100,
      render: (rating: number) => <Text strong>★ {rating}</Text>,
    },
    {
      title: 'THAO TÁC NHANH',
      key: 'actions',
      width: 125,
      fixed: 'right',
      render: () => (
        <Button
          className="deal-link-button"
          type="primary"
          size="small"
          icon={<LinkOutlined />}
        >
          Lấy link
        </Button>
      ),
    },
  ]

  const categories = [...new Set(DEAL_SHOPS.map((shop) => shop.category))]

  return (
    <main className="deal-hunting-page">
      <header className="deal-page-header">
        <div>
          <Title level={3}>Hoa hồng Shopee</Title>
          <div className="deal-page-tabs" role="tablist">
            <button
              type="button"
              className={activeTab === 'shops' ? 'active' : ''}
              role="tab"
              aria-selected={activeTab === 'shops'}
              onClick={() => {
                setActiveTab('shops')
                setCurrentPage(1)
              }}
            >
              Hoa hồng Xtra (Shop) <span>312</span>
            </button>
            <button
              type="button"
              className={activeTab === 'products' ? 'active' : ''}
              role="tab"
              aria-selected={activeTab === 'products'}
              onClick={() => {
                setActiveTab('products')
                setCurrentPage(1)
              }}
            >
              Hoa hồng Sản phẩm <span>1,428</span>
            </button>
          </div>
        </div>
        <Text className="deal-price-note">
          Giá và hoa hồng có thể thay đổi, hãy kiểm tra lại trước khi đăng bài.
        </Text>
      </header>

      <section className="deal-summary-grid" aria-label="Tổng quan hoa hồng">
        <Card className="deal-summary-card">
          <div className="deal-summary-label">
            <Text>SHOP CÓ HOA HỒNG XTRA</Text>
            <Tag color="success">+9.8%</Tag>
          </div>
          <div className="deal-summary-value">
            <strong>312</strong>
            <span>shop</span>
          </div>
          <Text className="deal-summary-note">
            Cập nhật theo chiến dịch của Shopee
          </Text>
        </Card>
        <Card className="deal-summary-card">
          <Text className="deal-summary-label">XTRA CAO NHẤT</Text>
          <div className="deal-summary-value">
            <strong>35.5%</strong>
            <span>(Shop trả thêm 24%)</span>
          </div>
          <Text className="deal-summary-note">DermCare Vietnam Official</Text>
        </Card>
        <Card className="deal-summary-card">
          <Text className="deal-summary-label">SẮP HẾT HẠN TRONG 3 NGÀY</Text>
          <div className="deal-summary-value">
            <strong>14</strong>
            <span>shop</span>
          </div>
          <Text className="deal-summary-note">
            Nên đăng sớm để kịp khung mức hoa hồng
          </Text>
        </Card>
        <Card className="deal-summary-card">
          <Text className="deal-summary-label">SẢN PHẨM THUỘC CÁC SHOP</Text>
          <div className="deal-summary-value">
            <strong>18,4K</strong>
            <span>SKU</span>
          </div>
          <Text className="deal-summary-note">
            Bấm “Xem sản phẩm” để lọc theo shop
          </Text>
        </Card>
      </section>

      <section className="deal-list-panel" aria-label="Danh sách hoa hồng">
        <div className="deal-filter-toolbar">
          <Input
            className="deal-search-input"
            value={searchValue}
            onChange={(event) => {
              setSearchValue(event.target.value)
              setCurrentPage(1)
            }}
            prefix={<SearchOutlined />}
            placeholder={
              activeTab === 'shops'
                ? 'Tìm tên shop, link shop trên Shopee...'
                : 'Tìm tên sản phẩm, shop trên Shopee...'
            }
            allowClear
          />
          <Select
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={[
              { value: 'all', label: 'Tất cả ngành hàng' },
              ...categories.map((category) => ({
                value: category,
                label: category,
              })),
            ]}
            aria-label="Lọc theo ngành hàng"
          />
          <Select
            value={storeTypeFilter}
            onChange={setStoreTypeFilter}
            options={[
              { value: 'all', label: 'Tất cả loại shop' },
              { value: 'mall', label: 'Shopee Mall' },
              { value: 'preferred', label: 'Yêu thích' },
              { value: 'normal', label: 'Shop thường' },
            ]}
            aria-label="Lọc theo loại shop"
          />
          <Select
            value={minXtraFilter}
            onChange={setMinXtraFilter}
            options={[
              { value: 'all', label: 'Xtra tối thiểu: Tất cả' },
              { value: '20', label: 'Xtra từ 20%' },
              { value: '30', label: 'Xtra từ 30%' },
            ]}
            aria-label="Lọc theo mức hoa hồng"
          />
          <Select
            value={sortBy}
            onChange={setSortBy}
            options={[
              { value: 'xtra-desc', label: 'Sắp xếp: Xtra cao nhất' },
              { value: 'xtra-asc', label: 'Xtra thấp nhất' },
              { value: 'expiry', label: 'Sắp hết hạn' },
            ]}
            aria-label="Sắp xếp danh sách"
          />
          <Button
            className="deal-refresh-button"
            icon={<ReloadOutlined />}
            aria-label="Làm mới danh sách"
            onClick={() => message.success('Danh sách hoa hồng đã được làm mới')}
          />
        </div>

        <div className="deal-quick-filters">
          <Button
            type={shopFilter === 'all' ? 'primary' : 'default'}
            onClick={() => setShopFilter('all')}
          >
            Tất cả shop (312)
          </Button>
          <Button
            type={shopFilter === 'expiring' ? 'primary' : 'default'}
            onClick={() => setShopFilter('expiring')}
          >
            Sắp hết hạn (14)
          </Button>
          <Button
            type={shopFilter === 'high-xtra' ? 'primary' : 'default'}
            onClick={() => setShopFilter('high-xtra')}
          >
            Xtra cao (&gt;20%)
          </Button>
          <Button
            type={shopFilter === 'mall' ? 'primary' : 'default'}
            onClick={() => setShopFilter('mall')}
          >
            Shopee Mall
          </Button>
        </div>

        <div className="deal-table-toolbar">
          <Checkbox
            checked={
              activeTab === 'shops'
                ? allVisibleShopsSelected
                : allVisibleProductsSelected
            }
            indeterminate={
              activeTab === 'shops'
                ? selectedShopKeys.length > 0 && !allVisibleShopsSelected
                : selectedProductKeys.length > 0 && !allVisibleProductsSelected
            }
            onChange={(event) => {
              if (activeTab === 'shops') {
                setSelectedShopKeys((current) =>
                  event.target.checked
                    ? [...new Set([...current, ...visibleShopKeys])]
                    : current.filter((key) => !visibleShopKeys.includes(key)),
                )
              } else {
                setSelectedProductKeys((current) =>
                  event.target.checked
                    ? [...new Set([...current, ...visibleProductKeys])]
                    : current.filter((key) => !visibleProductKeys.includes(key)),
                )
              }
            }}
          >
            Chọn toàn bộ (
            {activeTab === 'shops'
              ? selectedShopKeys.length
              : selectedProductKeys.length}{' '}
            / {activeTab === 'shops' ? 312 : '1,428'}{' '}
            {activeTab === 'shops' ? 'shop' : 'sản phẩm'} trên trang)
          </Checkbox>
          <Button
            type="link"
            icon={<DownloadOutlined />}
            onClick={handleExport}
          >
            Xuất file CSV / Sub_ID
          </Button>
        </div>

        <div className="deal-table-scroll">
          {activeTab === 'shops' ? (
            <Table<DealShop>
              rowKey="key"
              columns={shopColumns}
              dataSource={filteredShops}
              pagination={false}
              scroll={{ x: 1047 }}
              size="small"
              rowClassName={(shop) =>
                selectedShopKeys.includes(shop.key)
                  ? 'deal-hunting-row deal-hunting-row-selected'
                  : 'deal-hunting-row'
              }
            />
          ) : (
            <Table<DealProduct>
              rowKey="key"
              columns={productColumns}
              dataSource={filteredProducts}
              pagination={false}
              scroll={{ x: 1047 }}
              size="small"
              rowClassName={(product) =>
                selectedProductKeys.includes(product.key)
                  ? 'deal-hunting-row deal-hunting-row-selected'
                  : 'deal-hunting-row'
              }
            />
          )}
        </div>

        <footer className="deal-pagination-footer">
          <Text>
            Hiển thị {activeRowsCount ? (currentPage - 1) * 6 + 1 : 0}–
            {(currentPage - 1) * 6 + activeRowsCount} · Dữ liệu cập nhật 14 giây trước
          </Text>
          <Pagination
            size="small"
            current={currentPage}
            pageSize={6}
            total={totalRecords}
            showSizeChanger={false}
            onChange={setCurrentPage}
          />
        </footer>
      </section>
    </main>
  )
}
