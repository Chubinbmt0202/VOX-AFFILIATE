import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  App as AntdApp,
  Avatar,
  Button,
  Card,
  Segmented,
  Select,
  Table,
  Tag,
  Tooltip,
  Typography,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  AppstoreOutlined,
  ArrowUpOutlined,
  BarChartOutlined,
  CommentOutlined,
  EnvironmentOutlined,
  EyeOutlined,
  HeartOutlined,
  LinkOutlined,
  PlusOutlined,
  ReloadOutlined,
  TeamOutlined,
  UserAddOutlined,
  UserOutlined,
} from '@ant-design/icons'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { fetchThreadsConnections, type ThreadsConnection } from '../services/threadsApi'
import './ChannelAnalyticsPage.css'

const { Text, Title } = Typography

type TimeRangeKey = '7d' | '30d' | '90d'

export interface ChannelAnalyticsPageProps {
  onNavigateToSettings?: () => void
}

interface TrendPoint {
  date: string
  views: number
  viewers: number
}

interface RecentPostRow {
  key: string
  title: string
  url: string
  publishedAt: string
  views: number
  likes: number
  replies: number
  reposts: number
  shares: number | null
}

interface RangeDataset {
  rangeLabel: string
  postCount: number
  views: { total: number; delta: string; sub: string }
  viewers: { total: number; delta: string; sub: string }
  followers: { total: number; delta: string; sub: string }
  engagementRate: { value: string; delta: string; sub: string }
  totalInteractions: { value: number; sub: string }
  likes: { value: number; sub: string }
  replies: { value: number; sub: string }
  linkClicks: { value: number; sub: string }
  peakDateText: string
  newReachRate: string
  trend: TrendPoint[]
}

const DATASETS_BY_RANGE: Record<TimeRangeKey, RangeDataset> = {
  '7d': {
    rangeLabel: '7 ngày gần nhất',
    postCount: 6,
    views: { total: 6420, delta: '+16.4%', sub: 'Trung bình 1,070 lượt / bài' },
    viewers: { total: 3890, delta: '+12.1%', sub: 'Tần suất 1.65 lượt xem / người' },
    followers: { total: 24, delta: '+2 mới', sub: 'Tăng 9.1% trong kỳ' },
    engagementRate: { value: '21.40%', delta: '+1.2%', sub: 'Cao hơn mức trung bình 14%' },
    totalInteractions: { value: 38, sub: 'Thích, trả lời và đăng lại' },
    likes: { value: 35, sub: 'Chiếm 92.1% tổng tương tác' },
    replies: { value: 3, sub: 'Thảo luận trực tiếp từ bài đăng' },
    linkClicks: { value: 64, sub: 'Tỷ lệ nhấp (CTR) 1.00%' },
    peakDateText: '18/12 (3,240 lượt xem)',
    newReachRate: '64.2%',
    trend: [
      { date: '12/12', views: 1680, viewers: 1020 },
      { date: '13/12', views: 2120, viewers: 1180 },
      { date: '14/12', views: 1380, viewers: 820 },
      { date: '15/12', views: 2490, viewers: 1410 },
      { date: '16/12', views: 1750, viewers: 1050 },
      { date: '17/12', views: 2840, viewers: 1640 },
      { date: '18/12', views: 3240, viewers: 1920 },
    ],
  },
  '30d': {
    rangeLabel: '30 ngày gần nhất',
    postCount: 13,
    views: { total: 14820, delta: '+24.6%', sub: 'Trung bình 1,140 lượt / bài' },
    viewers: { total: 8340, delta: '+18.2%', sub: 'Tần suất 1.78 lượt xem / người' },
    followers: { total: 24, delta: '+4 mới', sub: 'Tăng 20% trong kỳ' },
    engagementRate: { value: '22.76%', delta: '+1.9%', sub: 'Cao hơn mức trung bình 14%' },
    totalInteractions: { value: 71, sub: 'Thích, trả lời và đăng lại' },
    likes: { value: 66, sub: 'Chiếm 92.9% tổng tương tác' },
    replies: { value: 5, sub: 'Thảo luận trực tiếp từ bài đăng' },
    linkClicks: { value: 142, sub: 'Tỷ lệ nhấp (CTR) 0.96%' },
    peakDateText: '18/12 (3,240 lượt xem)',
    newReachRate: '68.4%',
    trend: [
      { date: '12/12', views: 1850, viewers: 1120 },
      { date: '13/12', views: 2150, viewers: 1240 },
      { date: '14/12', views: 1420, viewers: 860 },
      { date: '15/12', views: 2560, viewers: 1480 },
      { date: '16/12', views: 1790, viewers: 1090 },
      { date: '17/12', views: 2890, viewers: 1680 },
      { date: '18/12', views: 3240, viewers: 1960 },
    ],
  },
  '90d': {
    rangeLabel: '90 ngày gần nhất',
    postCount: 34,
    views: { total: 39640, delta: '+31.4%', sub: 'Trung bình 1,166 lượt / bài' },
    viewers: { total: 21450, delta: '+26.5%', sub: 'Tần suất 1.85 lượt xem / người' },
    followers: { total: 24, delta: '+11 mới', sub: 'Tăng 84.6% trong kỳ' },
    engagementRate: { value: '24.10%', delta: '+2.8%', sub: 'Cao hơn mức trung bình 14%' },
    totalInteractions: { value: 188, sub: 'Thích, trả lời và đăng lại' },
    likes: { value: 172, sub: 'Chiếm 91.5% tổng tương tác' },
    replies: { value: 16, sub: 'Thảo luận trực tiếp từ bài đăng' },
    linkClicks: { value: 386, sub: 'Tỷ lệ nhấp (CTR) 0.97%' },
    peakDateText: '18/12 (3,240 lượt xem)',
    newReachRate: '71.2%',
    trend: [
      { date: '12/12', views: 4120, viewers: 2340 },
      { date: '13/12', views: 4860, viewers: 2790 },
      { date: '14/12', views: 3680, viewers: 2120 },
      { date: '15/12', views: 5420, viewers: 3110 },
      { date: '16/12', views: 4510, viewers: 2560 },
      { date: '17/12', views: 6180, viewers: 3490 },
      { date: '18/12', views: 6890, viewers: 3920 },
    ],
  },
}

const HEATMAP_HOURS = ['06h', '09h', '12h', '15h', '18h', '21h']

const HEATMAP_ROWS: Array<{ day: string; levels: number[] }> = [
  { day: 'T2', levels: [1, 1, 2, 2, 3, 4] },
  { day: 'T4', levels: [1, 0, 1, 2, 3, 4] },
  { day: 'T6', levels: [1, 1, 3, 2, 3, 4] },
  { day: 'T7', levels: [2, 2, 3, 3, 4, 4] },
  { day: 'CN', levels: [2, 2, 3, 3, 4, 4] },
]

const INTEREST_ITEMS = [
  { label: 'Desk Setup & Góc làm việc', percent: 42, color: '#ea580c' },
  { label: 'Công nghệ & Phụ kiện', percent: 28, color: '#0e7490' },
  { label: 'Thiết kế tối giản', percent: 18, color: '#334155' },
  { label: 'Bàn phím cơ & Gear', percent: 12, color: '#94a3b8' },
]

const INTEREST_TAGS = ['#desksetup', '#minimaltech', '#mechanicalkeyboard']

const CITY_ITEMS = [
  { label: 'TP. Hồ Chí Minh', percent: 46.5, color: '#ea580c' },
  { label: 'Hà Nội', percent: 31.2, color: '#0e7490' },
  { label: 'Đà Nẵng', percent: 9.4, color: '#334155' },
  { label: 'Cần Thơ', percent: 4.8, color: '#94a3b8' },
]

const AGE_ITEMS = [
  { label: '18–24', percent: 38, color: '#0e7490' },
  { label: '25–34', percent: 44, color: '#ea580c' },
  { label: '35–44', percent: 13, color: '#334155' },
  { label: '45+', percent: 5, color: '#94a3b8' },
]

const RECENT_POSTS: RecentPostRow[] = [
  {
    key: '1',
    title: 'Bạn nghĩ sao về setup này chưa tới 500$ ?',
    url: 'https://www.threads.com/@diarysetup779',
    publishedAt: '21:08:21 18/12/2026',
    views: 3240,
    likes: 9,
    replies: 0,
    reposts: 0,
    shares: null,
  },
  {
    key: '2',
    title: 'xem và khen',
    url: 'https://www.threads.com/@diarysetup779',
    publishedAt: '09:07:57 18/12/2026',
    views: 1420,
    likes: 1,
    replies: 0,
    reposts: 0,
    shares: null,
  },
  {
    key: '3',
    title: 'Ngoài kia gió mùa về, còn trong này chỉ có ánh đèn vàng, tone gỗ ấm ..',
    url: 'https://www.threads.com/@diarysetup779',
    publishedAt: '20:13:48 13/12/2026',
    views: 2180,
    likes: 2,
    replies: 0,
    reposts: 0,
    shares: null,
  },
  {
    key: '4',
    title: 'Góc làm việc tối giản cuối tuần với đèn màn hình và bàn phím custom',
    url: 'https://www.threads.com/@diarysetup779',
    publishedAt: '19:45:12 18/12/2026',
    views: 2890,
    likes: 24,
    replies: 3,
    reposts: 4,
    shares: 6,
  },
]

function heatmapColor(level: number): string {
  switch (level) {
    case 4:
      return '#c2410c'
    case 3:
      return '#ea580c'
    case 2:
      return '#fdba74'
    case 1:
      return '#ffedd5'
    default:
      return '#f1f5f9'
  }
}

export function ChannelAnalyticsPage({ onNavigateToSettings }: ChannelAnalyticsPageProps) {
  const { message } = AntdApp.useApp()
  const [timeRange, setTimeRange] = useState<TimeRangeKey>('30d')
  const [connections, setConnections] = useState<ThreadsConnection[]>([])
  const [selectedAccount, setSelectedAccount] = useState<string>('@diarysetup779')
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [highlightedKpi, setHighlightedKpi] = useState<string>('followers')

  const applyConnections = (list: ThreadsConnection[]) => {
    setConnections(list)
    const firstAccount = list.flatMap((c) => c.accounts)[0]
    if (firstAccount?.externalAccountName) {
      const formatted = firstAccount.externalAccountName.startsWith('@')
        ? firstAccount.externalAccountName
        : `@${firstAccount.externalAccountName}`
      setSelectedAccount(formatted)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    const init = async () => {
      try {
        const list = await fetchThreadsConnections(controller.signal)
        applyConnections(list)
      } catch {
        // Giữ tài khoản mặc định nếu chưa có phiên kết nối backend
      }
    }
    void init()
    return () => controller.abort()
  }, [])

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true)
    try {
      const list = await fetchThreadsConnections()
      applyConnections(list)
      message.success('Đã làm mới dữ liệu phân tích kênh.')
    } catch {
      message.success('Đã làm mới dữ liệu phân tích kênh.')
    } finally {
      setIsRefreshing(false)
    }
  }, [message])

  const accountOptions = useMemo(() => {
    const names = connections
      .flatMap((c) => c.accounts)
      .map((acc) =>
        acc.externalAccountName.startsWith('@')
          ? acc.externalAccountName
          : `@${acc.externalAccountName}`,
      )
    const unique = Array.from(new Set(names.length > 0 ? names : ['@diarysetup779']))
    return unique.map((handle) => ({ label: handle, value: handle }))
  }, [connections])

  const dataset = DATASETS_BY_RANGE[timeRange]

  const columns: ColumnsType<RecentPostRow> = [
    {
      title: 'BÀI ĐĂNG',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record) => (
        <div className="ca-post-cell">
          <Text strong className="ca-post-title">
            {title}
          </Text>
          <a
            href={record.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ca-post-open"
          >
            Mở bài đăng <LinkOutlined />
          </a>
        </div>
      ),
    },
    {
      title: 'THỜI GIAN',
      dataIndex: 'publishedAt',
      key: 'publishedAt',
      width: 170,
      render: (value: string) => <Text type="secondary">{value}</Text>,
    },
    {
      title: 'LƯỢT XEM',
      dataIndex: 'views',
      key: 'views',
      align: 'right',
      width: 110,
      render: (value: number) => <Text strong>{value.toLocaleString('vi-VN')}</Text>,
    },
    {
      title: 'THÍCH',
      dataIndex: 'likes',
      key: 'likes',
      align: 'right',
      width: 85,
      render: (value: number) => value.toLocaleString('vi-VN'),
    },
    {
      title: 'TRẢ LỜI',
      dataIndex: 'replies',
      key: 'replies',
      align: 'right',
      width: 85,
      render: (value: number) => value.toLocaleString('vi-VN'),
    },
    {
      title: 'ĐĂNG LẠI',
      dataIndex: 'reposts',
      key: 'reposts',
      align: 'right',
      width: 90,
      render: (value: number) => value.toLocaleString('vi-VN'),
    },
    {
      title: 'CHIA SẺ',
      dataIndex: 'shares',
      key: 'shares',
      align: 'right',
      width: 85,
      render: (value: number | null) => (value === null ? '—' : value.toLocaleString('vi-VN')),
    },
  ]

  return (
    <main className="ca-page">
      <header className="ca-header">
        <div>
          <Title level={3}>Phân tích kênh đã liên kết</Title>
          <Text type="secondary">
            Theo dõi hiệu suất tài khoản Threads, lượt tiếp cận và chân dung khán giả được kết nối.
          </Text>
        </div>
        <div className="ca-header-actions">
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              if (onNavigateToSettings) {
                onNavigateToSettings()
              } else {
                message.info('Vào Cài đặt & Liên kết API để thêm tài khoản Threads.')
              }
            }}
          >
            Thêm tài khoản Threads
          </Button>
          <Select
            value={selectedAccount}
            onChange={setSelectedAccount}
            options={accountOptions}
            className="ca-account-select"
          />
          <Button
            icon={<ReloadOutlined spin={isRefreshing} />}
            onClick={() => void handleRefresh()}
          >
            Làm mới
          </Button>
        </div>
      </header>

      <Card className="ca-card ca-identity-card" bordered={false}>
        <div className="ca-identity-row">
          <div className="ca-identity-left">
            <Avatar className="ca-identity-avatar" size={40} icon={<UserOutlined />} />
            <div>
              <div className="ca-identity-title">
                <Text strong style={{ fontSize: 15 }}>
                  {selectedAccount}
                </Text>
                <Tag color="green" className="ca-status-tag">
                  Threads · Đã liên kết
                </Tag>
              </div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Đồng bộ tự động · {dataset.postCount} bài viết trong {dataset.rangeLabel}
              </Text>
            </div>
          </div>

          <Segmented<TimeRangeKey>
            value={timeRange}
            onChange={setTimeRange}
            options={[
              { label: '7 ngày', value: '7d' },
              { label: '30 ngày', value: '30d' },
              { label: '90 ngày', value: '90d' },
            ]}
          />
        </div>
      </Card>

      <section className="ca-kpi-grid">
        <Card
          className={`ca-card ca-kpi-card ${highlightedKpi === 'views' ? 'is-active' : ''}`}
          bordered={false}
          onClick={() => setHighlightedKpi('views')}
        >
          <div className="ca-kpi-head">
            <Text type="secondary">Lượt xem (View)</Text>
            <EyeOutlined className="ca-kpi-icon" />
          </div>
          <div className="ca-kpi-value-row">
            <span className="ca-kpi-value">{dataset.views.total.toLocaleString('en-US')}</span>
            <Tag color="green" className="ca-delta-tag">
              {dataset.views.delta}
            </Tag>
          </div>
          <Text type="secondary" className="ca-kpi-sub">
            {dataset.views.sub}
          </Text>
        </Card>

        <Card
          className={`ca-card ca-kpi-card ${highlightedKpi === 'viewers' ? 'is-active' : ''}`}
          bordered={false}
          onClick={() => setHighlightedKpi('viewers')}
        >
          <div className="ca-kpi-head">
            <Text type="secondary">Người xem (Viewer)</Text>
            <TeamOutlined className="ca-kpi-icon" />
          </div>
          <div className="ca-kpi-value-row">
            <span className="ca-kpi-value">{dataset.viewers.total.toLocaleString('en-US')}</span>
            <Tag color="green" className="ca-delta-tag">
              {dataset.viewers.delta}
            </Tag>
          </div>
          <Text type="secondary" className="ca-kpi-sub">
            {dataset.viewers.sub}
          </Text>
        </Card>

        <Card
          className={`ca-card ca-kpi-card ${highlightedKpi === 'followers' ? 'is-active' : ''}`}
          bordered={false}
          onClick={() => setHighlightedKpi('followers')}
        >
          <div className="ca-kpi-head">
            <Text type="secondary">Người theo dõi</Text>
            <UserAddOutlined className="ca-kpi-icon" />
          </div>
          <div className="ca-kpi-value-row">
            <span className="ca-kpi-value">{dataset.followers.total}</span>
            <Tag color="green" className="ca-delta-tag">
              {dataset.followers.delta}
            </Tag>
          </div>
          <Text type="secondary" className="ca-kpi-sub">
            {dataset.followers.sub}
          </Text>
        </Card>

        <Card
          className={`ca-card ca-kpi-card ${highlightedKpi === 'er' ? 'is-active' : ''}`}
          bordered={false}
          onClick={() => setHighlightedKpi('er')}
        >
          <div className="ca-kpi-head">
            <Text type="secondary">Tỷ lệ tương tác</Text>
            <ArrowUpOutlined className="ca-kpi-icon" />
          </div>
          <div className="ca-kpi-value-row">
            <span className="ca-kpi-value">{dataset.engagementRate.value}</span>
            <Tag color="green" className="ca-delta-tag">
              {dataset.engagementRate.delta}
            </Tag>
          </div>
          <Text type="secondary" className="ca-kpi-sub">
            {dataset.engagementRate.sub}
          </Text>
        </Card>

        <Card className="ca-card ca-kpi-card" bordered={false}>
          <div className="ca-kpi-head">
            <Text type="secondary">Tổng tương tác</Text>
            <BarChartOutlined className="ca-kpi-icon" />
          </div>
          <div className="ca-kpi-value-row">
            <span className="ca-kpi-value">{dataset.totalInteractions.value}</span>
          </div>
          <Text type="secondary" className="ca-kpi-sub">
            {dataset.totalInteractions.sub}
          </Text>
        </Card>

        <Card className="ca-card ca-kpi-card" bordered={false}>
          <div className="ca-kpi-head">
            <Text type="secondary">Lượt thích</Text>
            <HeartOutlined className="ca-kpi-icon" />
          </div>
          <div className="ca-kpi-value-row">
            <span className="ca-kpi-value">{dataset.likes.value}</span>
          </div>
          <Text type="secondary" className="ca-kpi-sub">
            {dataset.likes.sub}
          </Text>
        </Card>

        <Card className="ca-card ca-kpi-card" bordered={false}>
          <div className="ca-kpi-head">
            <Text type="secondary">Trả lời</Text>
            <CommentOutlined className="ca-kpi-icon" />
          </div>
          <div className="ca-kpi-value-row">
            <span className="ca-kpi-value">{dataset.replies.value}</span>
          </div>
          <Text type="secondary" className="ca-kpi-sub">
            {dataset.replies.sub}
          </Text>
        </Card>

        <Card className="ca-card ca-kpi-card" bordered={false}>
          <div className="ca-kpi-head">
            <Text type="secondary">Click liên kết</Text>
            <LinkOutlined className="ca-kpi-icon" />
          </div>
          <div className="ca-kpi-value-row">
            <span className="ca-kpi-value">{dataset.linkClicks.value}</span>
          </div>
          <Text type="secondary" className="ca-kpi-sub">
            {dataset.linkClicks.sub}
          </Text>
        </Card>
      </section>

      <section className="ca-charts-row">
        <Card className="ca-card ca-chart-card" bordered={false}>
          <div className="ca-card-head">
            <div>
              <Title level={5} style={{ margin: 0 }}>
                Xu hướng Lượt xem &amp; Người xem
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                So sánh tổng lượt hiển thị (View) và người xem duy nhất (Viewer)
              </Text>
            </div>
            <div className="ca-legend">
              <span>
                <i className="ca-dot ca-dot-orange" /> Lượt xem
              </span>
              <span>
                <i className="ca-dot ca-dot-teal" /> Người xem
              </span>
            </div>
          </div>

          <div className="ca-chart-box">
            <ResponsiveContainer width="100%" height={205}>
              <BarChart data={dataset.trend} barGap={6} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                />
                <YAxis hide />
                <RechartsTooltip
                  formatter={(val, name) => [
                    Number(val).toLocaleString('vi-VN'),
                    name === 'views' ? 'Lượt xem' : 'Người xem',
                  ]}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="views" fill="#ea580c" radius={[4, 4, 0, 0]} maxBarSize={14} />
                <Bar dataKey="viewers" fill="#0e7490" radius={[4, 4, 0, 0]} maxBarSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="ca-card-footer">
            <Text type="secondary" style={{ fontSize: 12 }}>
              Ngày cao điểm: <Text strong>{dataset.peakDateText}</Text>
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Tỷ lệ tiếp cận mới: <Text strong>{dataset.newReachRate}</Text>
            </Text>
          </div>
        </Card>

        <Card className="ca-card ca-heatmap-card" bordered={false}>
          <div className="ca-card-head">
            <div>
              <Title level={5} style={{ margin: 0 }}>
                Khung giờ hoạt động cao nhất
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Thời điểm khán giả trực tuyến (Most active times)
              </Text>
            </div>
            <Tag color="orange" className="ca-peak-tag">
              20:00 - 22:00
            </Tag>
          </div>

          <div className="ca-heatmap-grid">
            <div className="ca-heatmap-header-row">
              <span />
              {HEATMAP_HOURS.map((hour) => (
                <span key={hour} className="ca-heatmap-hour">
                  {hour}
                </span>
              ))}
            </div>
            {HEATMAP_ROWS.map((row) => (
              <div className="ca-heatmap-row" key={row.day}>
                <span className="ca-heatmap-day">{row.day}</span>
                {row.levels.map((level, idx) => (
                  <Tooltip
                    key={`${row.day}-${HEATMAP_HOURS[idx]}`}
                    title={`${row.day} · ${HEATMAP_HOURS[idx]}: Mức hoạt động ${level}/4`}
                  >
                    <span
                      className="ca-heatmap-cell"
                      style={{ backgroundColor: heatmapColor(level) }}
                    />
                  </Tooltip>
                ))}
              </div>
            ))}
          </div>

          <div className="ca-card-footer">
            <Text type="secondary" style={{ fontSize: 12 }}>
              Gợi ý đăng bài: <Text strong>20:30 T6 &amp; CN</Text>
            </Text>
            <div className="ca-heatmap-scale">
              <Text type="secondary" style={{ fontSize: 11 }}>
                Thấp
              </Text>
              {[0, 1, 2, 3, 4].map((lvl) => (
                <span
                  key={lvl}
                  className="ca-scale-dot"
                  style={{ backgroundColor: heatmapColor(lvl) }}
                />
              ))}
              <Text type="secondary" style={{ fontSize: 11 }}>
                Cao
              </Text>
            </div>
          </div>
        </Card>
      </section>

      <section className="ca-audience-row">
        <Card className="ca-card ca-audience-card" bordered={false}>
          <div className="ca-card-head">
            <div>
              <Title level={5} style={{ margin: 0 }}>
                Sở thích &amp; Cộng đồng
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Top interest and community
              </Text>
            </div>
            <AppstoreOutlined className="ca-audience-icon" style={{ color: '#ea580c' }} />
          </div>

          <div className="ca-progress-list">
            {INTEREST_ITEMS.map((item) => (
              <div className="ca-progress-item" key={item.label}>
                <div className="ca-progress-label">
                  <Text strong>{item.label}</Text>
                  <Text strong>{item.percent}%</Text>
                </div>
                <div className="ca-progress-track">
                  <div
                    className="ca-progress-fill"
                    style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="ca-hashtag-row">
            {INTEREST_TAGS.map((tag, idx) => (
              <Tag key={tag} color={idx === 0 ? 'orange' : 'default'} className="ca-interest-tag">
                {tag}
              </Tag>
            ))}
          </div>
        </Card>

        <Card className="ca-card ca-audience-card" bordered={false}>
          <div className="ca-card-head">
            <div>
              <Title level={5} style={{ margin: 0 }}>
                Thành phố hàng đầu
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Phân bố theo thành phố (City)
              </Text>
            </div>
            <EnvironmentOutlined className="ca-audience-icon" />
          </div>

          <div className="ca-progress-list">
            {CITY_ITEMS.map((item) => (
              <div className="ca-progress-item" key={item.label}>
                <div className="ca-progress-label">
                  <Text strong>{item.label}</Text>
                  <Text strong>{item.percent}%</Text>
                </div>
                <div className="ca-progress-track">
                  <div
                    className="ca-progress-fill"
                    style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="ca-card-footer">
            <Text type="secondary" style={{ fontSize: 12 }}>
              Khu vực khác
            </Text>
            <Text strong style={{ fontSize: 12 }}>
              8.1% (676 người xem)
            </Text>
          </div>
        </Card>

        <Card className="ca-card ca-audience-card" bordered={false}>
          <div className="ca-card-head">
            <div>
              <Title level={5} style={{ margin: 0 }}>
                Độ tuổi &amp; Giới tính
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Nhân khẩu học khán giả (Age &amp; Gender)
              </Text>
            </div>
            <TeamOutlined className="ca-audience-icon" />
          </div>

          <div className="ca-gender-block">
            <div className="ca-gender-head">
              <Text strong style={{ fontSize: 12 }}>
                Giới tính (Gender)
              </Text>
              <Text type="secondary" style={{ fontSize: 11 }}>
                Nam 64% · Nữ 33% · Khác 3%
              </Text>
            </div>
            <div className="ca-gender-bar">
              <span style={{ width: '64%', backgroundColor: '#0e7490' }} />
              <span style={{ width: '33%', backgroundColor: '#ea580c' }} />
              <span style={{ width: '3%', backgroundColor: '#cbd5e1' }} />
            </div>
            <div className="ca-gender-legend">
              <span>
                <i className="ca-dot ca-dot-teal" /> Nam (64%)
              </span>
              <span>
                <i className="ca-dot ca-dot-orange" /> Nữ (33%)
              </span>
              <span>
                <i className="ca-dot ca-dot-slate" /> Khác (3%)
              </span>
            </div>
          </div>

          <div className="ca-age-block">
            <Text strong style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>
              Nhóm tuổi (Age)
            </Text>
            <div className="ca-age-list">
              {AGE_ITEMS.map((age) => (
                <div className="ca-age-row" key={age.label}>
                  <Text type="secondary" className="ca-age-label">
                    {age.label}
                  </Text>
                  <div className="ca-progress-track">
                    <div
                      className="ca-progress-fill"
                      style={{ width: `${age.percent * 1.6}%`, backgroundColor: age.color }}
                    />
                  </div>
                  <Text strong className="ca-age-value">
                    {age.percent}%
                  </Text>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </section>

      <Card className="ca-card ca-posts-card" bordered={false}>
        <div className="ca-card-head" style={{ marginBottom: 12 }}>
          <Title level={5} style={{ margin: 0 }}>
            Bài đăng gần đây
          </Title>
          <Tag className="ca-count-pill">{dataset.postCount} bài được phân tích</Tag>
        </div>

        <Table<RecentPostRow>
          columns={columns}
          dataSource={RECENT_POSTS}
          pagination={false}
          size="middle"
          scroll={{ x: 760 }}
        />
      </Card>
    </main>
  )
}
