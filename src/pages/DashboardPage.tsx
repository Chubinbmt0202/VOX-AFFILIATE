import { useState } from 'react'
import {
  App as AntdApp,
  Avatar,
  Button,
  Segmented,
  Switch,
  Tag,
  Typography,
} from 'antd'
import {
  ArrowDownOutlined,
  ArrowRightOutlined,
  ArrowUpOutlined,
  BarChartOutlined,
  BulbOutlined,
  CheckCircleFilled,
  ClockCircleOutlined,
  CopyOutlined,
  DownloadOutlined,
  FireOutlined,
  SettingOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import './DashboardPage.css'

const { Text, Title } = Typography

const kpis = [
  { label: 'TỔNG LƯỢT CLICK', value: '142,850', suffix: '', change: '+18.4%', note: 'CR Chuyển đổi', detail: '4.8%', color: 'green', points: '0,32 22,27 44,30 66,25 88,28 110,21 132,24 154,17 176,20 198,15' },
  { label: 'TỔNG ĐƠN HÀNG', value: '6,842', suffix: 'đơn', change: '+24.1%', note: 'Đang giao: 5,120', detail: 'Xong: 1,420', color: 'green', points: '0,30 22,27 44,28 66,20 88,24 110,17 132,18 154,13 176,12 198,7' },
  { label: 'HOA HỒNG ƯỚC TÍNH', value: '184,650,000', suffix: '₫', change: '+31.2%', note: 'Tỷ lệ hoa hồng Xtra', detail: '64.0%', color: 'orange', points: '0,31 22,29 44,27 66,30 88,22 110,24 132,18 154,20 176,12 198,8' },
  { label: 'EPC TRUNG BÌNH', value: '1,292', suffix: 'đ /click', change: '+11.5%', note: 'Kênh dẫn đầu', detail: 'SP Video (1.8k)', color: 'green', points: '0,29 22,30 44,26 66,27 88,22 110,23 132,19 154,20 176,14 198,12' },
  { label: 'TỶ LỆ HỦY / HOÀN', value: '4.12%', suffix: '', change: '-0.8%', note: 'Ngưỡng cảnh báo', detail: 'An toàn (<6%)', color: 'amber', points: '0,15 22,16 44,17 66,18 88,20 110,19 132,21 154,20 176,22 198,24' },
]

const channelMix = [
  { name: 'SP Video', percent: 48, amount: '68.8M', color: '#f97316' },
  { name: 'TikTok', percent: 28, amount: '51.7M', color: '#10b981' },
  { name: 'FB Reels', percent: 14, amount: '25.8M', color: '#f59e0b' },
  { name: 'YT Shorts', percent: 7, amount: '12.9M', color: '#ef4444' },
  { name: 'SEO/Bio', percent: 3, amount: '5.6M', color: '#94a3b8' },
]

const platformRows = [
  { name: 'Shopee Video Bot', color: '#f97316', spend: '3,450,000₫', revenue: '88,620,000₫', roi: '2,468%', status: 'SCALE UP', tone: 'success' },
  { name: 'TikTok Multi-Acc Matrix', color: '#10b981', spend: '6,800,000₫', revenue: '51,700,000₫', roi: '660%', status: 'RUNNING', tone: 'success' },
  { name: 'Facebook Reels Auto', color: '#3b82f6', spend: '5,200,000₫', revenue: '25,840,000₫', roi: '396%', status: 'OPTIMIZE', tone: 'warning' },
  { name: 'YouTube Shorts Batch', color: '#ef4444', spend: '2,100,000₫', revenue: '12,890,000₫', roi: '513%', status: 'STABLE', tone: 'success' },
]

const hours = [
  { time: '00h', value: 55, level: 'warm' },
  { time: '03h', value: 25, level: 'cool' },
  { time: '06h', value: 14, level: 'cool' },
  { time: '09h', value: 40, level: 'medium' },
  { time: '12h', value: 12, level: 'cool' },
  { time: '15h', value: 22, level: 'cool' },
  { time: '18h', value: 32, level: 'medium' },
  { time: '20h', value: 68, level: 'peak' },
  { time: '21h', value: 60, level: 'warm' },
  { time: '22h', value: 50, level: 'warm' },
]

const bestProducts = [
  { name: 'Bàn Chải Điện Sonic X-Pro Wave', category: 'Gia dụng thông minh', price: '489,000₫', xtra: '22.5%', orders: '1,248 đơn', commission: '137,316,000₫', image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=120&q=80', color: '#e8eef5' },
  { name: 'Tai Nghe Chống Ồn ANC AirFlow Gen 3', category: 'Phụ kiện công nghệ', price: '329,000₫', xtra: '18.0%', orders: '986 đơn', commission: '58,409,000₫', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=120&q=80', color: '#e7edf3' },
  { name: 'Serum Niacinamide 10% Phục Hồi Da', category: 'Mỹ phẩm & Skincare', price: '195,000₫', xtra: '25.0%', orders: '840 đơn', commission: '40,950,000₫', image: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=120&q=80', color: '#f6e8df' },
  { name: 'Vòng Tay Thông Minh Band Pro 8', category: 'Smart Wearables', price: '590,000₫', xtra: '15.0%', orders: '612 đơn', commission: '54,162,000₫', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=120&q=80', color: '#ece9f4' },
  { name: 'Bình Giữ Nhiệt Lock&Lock Titan 800ml', category: 'Đồ uống & Bếp', price: '249,000₫', xtra: '20.0%', orders: '534 đơn', commission: '26,693,000₫', image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=120&q=80', color: '#e8f0e9' },
]

const subIds = [
  { id: 'SPV_TechReview_01', channel: 'Shopee Video · Auto-Bot', clicks: '42,190', epc: '2,100₫', cr: '6.4%', status: 'Hoạt động', tone: 'success', icon: '▶' },
  { id: 'TK_NghienShopee_09', channel: 'TikTok Organic · Proxy #14', clicks: '31,520', epc: '1,640₫', cr: '5.2%', status: 'Hoạt động', tone: 'success', icon: '♪' },
  { id: 'FBG_DealNgonChopNhoang', channel: 'Group Facebook · Seeding Bot', clicks: '19,840', epc: '1,302₫', cr: '3.9%', status: 'Cảnh báo Rate', tone: 'warning', icon: '♧' },
  { id: 'BIO_Insta_GiaDungDep', channel: 'Instagram Bio · Link Tree', clicks: '8,940', epc: '1,215₫', cr: '4.1%', status: 'Hoạt động', tone: 'success', icon: '@' },
  { id: 'YTS_Shorts_Review04', channel: 'YouTube Shorts · Cookie Expired', clicks: '6,210', epc: '410₫', cr: '1.1%', status: 'Die Link / Lỗi', tone: 'danger', icon: '▶' },
]

const formatOptions = ['Hôm nay (24h)', '7 ngày qua', 'Tháng này', 'Tùy chỉnh']

function Sparkline({ points, color }: { points: string; color: string }) {
  return (
    <svg className="dashboard-sparkline" viewBox="0 0 198 38" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function DashboardPage() {
  const { message } = AntdApp.useApp()
  const [range, setRange] = useState('Hôm nay (24h)')
  const [realtime, setRealtime] = useState(true)

  const exportCsv = () => {
    const header = ['Sub_ID', 'Kênh', 'Clicks', 'EPC', 'CR', 'Trạng thái']
    const rows = subIds.map((item) => [item.id, item.channel, item.clicks, item.epc, item.cr, item.status])
    const content = [header, ...rows].map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(',')).join('\n')
    const objectUrl = URL.createObjectURL(new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = objectUrl
    anchor.download = 'vox-dashboard-subids.csv'
    anchor.click()
    URL.revokeObjectURL(objectUrl)
    message.success('Đã xuất báo cáo CSV')
  }

  const goTo = (path: string) => {
    window.history.pushState(null, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-heading">
        <div>
          <div className="dashboard-eyebrow"><span /> ENGINE TELEMETRY SYSTEM <b>/</b> <strong>NODE_VN_08 LIVE</strong></div>
          <div className="dashboard-title-row">
            <Title level={3}>Bảng Điều Hành Chiến Dịch Shopee Affiliate</Title>
            <Tag color="volcano">Flash Sale 15.3 Active</Tag>
          </div>
        </div>
        <div className="dashboard-toolbar">
          <Segmented value={range} onChange={(value) => setRange(String(value))} options={formatOptions} />
          <Button icon={<DownloadOutlined />} onClick={exportCsv}>Xuất dữ liệu CSV</Button>
          <Button
            className={realtime ? 'dashboard-realtime active' : 'dashboard-realtime'}
            icon={<ThunderboltOutlined />}
            onClick={() => setRealtime((value) => !value)}
          >
            {realtime ? '3s Realtime' : 'Realtime tạm dừng'}
          </Button>
        </div>
      </header>

      <section className="dashboard-kpis" aria-label="Chỉ số tổng quan">
        {kpis.map((item) => (
          <article className={`dashboard-kpi ${item.color}`} key={item.label}>
            <div className="dashboard-kpi-head">
              <span>{item.label}</span>
              <Tag>
                {item.color === 'amber' ? <ArrowDownOutlined /> : <ArrowUpOutlined />} {item.change}
              </Tag>
            </div>
            <div className="dashboard-kpi-value">
              {item.value}<small>{item.suffix}</small>
            </div>
            <div className="dashboard-kpi-note"><span>{item.note}</span><b>{item.detail}</b></div>
            <Sparkline points={item.points} color={item.color === 'orange' ? '#f04423' : item.color === 'amber' ? '#f59e0b' : '#00a878'} />
          </article>
        ))}
      </section>

      <section className="dashboard-middle">
        <article className="dashboard-panel dashboard-platform-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2><BarChartOutlined /> Phân Phối Nền Tảng &amp; Hiệu Quả Hoa Hồng</h2>
              <p>Tỷ trọng đóng góp doanh thu Affiliate từ 5 nguồn traffic chính</p>
            </div>
            <span className="dashboard-total">Tổng: 184.6M đ</span>
          </div>
          <div className="dashboard-mix-bar">
            {channelMix.map((channel) => (
              <span key={channel.name} style={{ width: `${channel.percent}%`, background: channel.color }} />
            ))}
          </div>
          <div className="dashboard-mix-legend">
            {channelMix.map((channel) => (
              <div key={channel.name}><i style={{ background: channel.color }} /><span>{channel.name}<b>{channel.percent}% ({channel.amount})</b></span></div>
            ))}
          </div>
          <div className="dashboard-platform-table">
            <div className="dashboard-table-head">
              <span>KÊNH PHÂN PHỐI</span><span>CHI PHÍ RENDER / ADS</span><span>DOANH THU THUẦN</span><span>ROI ADS</span><span>TRẠNG THÁI</span>
            </div>
            {platformRows.map((row) => (
              <div className="dashboard-platform-row" key={row.name}>
                <span className="dashboard-platform-name"><i style={{ background: row.color }} />{row.name}</span>
                <span>{row.spend}</span>
                <strong>{row.revenue}</strong>
                <b className="dashboard-roi">{row.roi}</b>
                <Button className={`dashboard-status ${row.tone}`} onClick={() => message.success(`${row.name}: ${row.status}`)}>{row.status}</Button>
              </div>
            ))}
          </div>
        </article>

        <article className="dashboard-panel dashboard-heat-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2><ClockCircleOutlined /> Khung Giờ Vàng Nổ Đơn (24H)</h2>
              <p>Heatmap phân bổ lượt click &amp; đơn hàng theo thời gian</p>
            </div>
            <Tag color="orange">Flash Sale Peak</Tag>
          </div>
          <div className="dashboard-heatmap">
            {hours.map((hour) => (
              <button
                type="button"
                key={hour.time}
                className={`dashboard-heat-column ${hour.level}`}
                onClick={() => message.info(`${hour.time}: khung giờ có ${hour.value}% lưu lượng click`)}
              >
                <span style={{ height: `${hour.value}%` }} />
                <small>{hour.time}</small>
              </button>
            ))}
          </div>
          <div className="dashboard-copilot">
            <div className="dashboard-copilot-title"><BulbOutlined /><strong>Obsidian AI Growth Copilot</strong><Tag color="volcano">Đề chính xác 98%</Tag></div>
            <p>Dự báo sóng mua sắm mạnh nhất lúc 20:00. Có thể đẩy thêm <b>35 video tự động</b> vào khung 19:45 để đón đầu Flash Sale Shopee Xtra.</p>
            <div>
              <Button type="primary" icon={<ThunderboltOutlined />} onClick={() => message.success('Đã thêm 35 video vào hàng đợi 19:45')}>Lên lịch bán ngay</Button>
              <Button onClick={() => message.info('Mở báo cáo dự báo khung giờ')}>Xem kịch bản</Button>
            </div>
          </div>
        </article>
      </section>

      <section className="dashboard-bottom">
        <article className="dashboard-panel dashboard-products-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2><FireOutlined /> Top 5 Sản Phẩm Nổ Đơn Đột Biến</h2>
              <p>Được phân phối qua hệ thống bot seeding và Shopee Video</p>
            </div>
            <Button type="link" onClick={() => goTo('/deal-hunting')}>Xem tất cả 450 deal <ArrowRightOutlined /></Button>
          </div>
          <div className="dashboard-product-table">
            <div className="dashboard-product-head">
              <span>SẢN PHẨM &amp; NGÀNH HÀNG</span><span>GIÁ BÁN</span><span>HOA HỒNG XTRA</span><span>ĐÃ CHỐT</span><span>TỔNG COMMISSION</span><span>HÀNH ĐỘNG</span>
            </div>
            {bestProducts.map((product) => (
              <div className="dashboard-product-row" key={product.name}>
                <div className="dashboard-product-info">
                  <img src={product.image} alt="" style={{ backgroundColor: product.color }} />
                  <span><strong>{product.name}</strong><small>{product.category} · <b>Fresh Xtra</b></small></span>
                </div>
                <span>{product.price}</span>
                <Tag color="volcano">{product.xtra} Xtra</Tag>
                <strong>{product.orders}</strong>
                <b className="dashboard-product-commission">{product.commission}</b>
                <Button size="small" icon={<CopyOutlined />} onClick={() => message.success(`Đã nhân bản chiến dịch: ${product.name}`)}>Nhân bản</Button>
              </div>
            ))}
          </div>
        </article>

        <article className="dashboard-panel dashboard-subid-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2><span className="dashboard-network-icon">✣</span> Kênh &amp; Sub_ID Hiệu Quả Nhất</h2>
              <p>Xếp hạng giá trị sinh lời trên từng click</p>
            </div>
            <span className="dashboard-online"><i /> 24/24 Online</span>
          </div>
          <div className="dashboard-subid-table">
            <div className="dashboard-subid-head">
              <span>SUB_ID / KÊNH</span><span>CLICKS</span><span>EPC</span><span>CR</span><span>TRẠNG THÁI</span>
            </div>
            {subIds.map((item) => (
              <div className="dashboard-subid-row" key={item.id}>
                <div className="dashboard-subid-name">
                  <Avatar size={20} className={`dashboard-subid-avatar ${item.tone}`}>{item.icon}</Avatar>
                  <span><strong>{item.id}</strong><small>{item.channel}</small></span>
                </div>
                <b>{item.clicks}</b>
                <b className={item.tone === 'danger' ? 'dashboard-low' : 'dashboard-good'}>{item.epc}</b>
                <span className={item.tone === 'danger' ? 'dashboard-low' : ''}>{item.cr}</span>
                <Tag className={`dashboard-subid-status ${item.tone}`}>{item.tone === 'success' && <CheckCircleFilled />}{item.status}</Tag>
              </div>
            ))}
          </div>
          <div className="dashboard-subid-footer">
            <Text type="secondary">Đang chạy 254 Sub_IDs tự động</Text>
            <Button icon={<SettingOutlined />} onClick={() => goTo('/link-subid')}>Cấu hình Proxy &amp; Tracking</Button>
          </div>
        </article>
      </section>
    </main>
  )
}
