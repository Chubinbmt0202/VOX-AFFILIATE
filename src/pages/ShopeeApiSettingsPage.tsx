import './ShopeeApiSettingsPage.css'
import { useState } from 'react'
import {
  App as AntdApp,
  Button,
  Card,
  Checkbox,
  Modal,
  Tag,
  Typography,
} from 'antd'
import type { ReactNode } from 'react'
import {
  CheckCircleFilled,
  FacebookFilled,
  InstagramOutlined,
  LockOutlined,
  PlusOutlined,
} from '@ant-design/icons'
import { AccountDetailsModal } from '../components/AccountDetailsModal'
import type {
  AccountDetail,
  AccountId,
  AccountPreferences,
  AccountStatus,
} from '../components/AccountDetailsModal'

const { Text } = Typography

interface AccountRowProps {
  id: AccountId
  status: AccountStatus
  avatar: string
  avatarColor: string
  name: string
  category: string
  isDefault?: boolean
  details: string
  notice?: string
  onViewDetails: (id: AccountId) => void
  onDisconnect: (id: AccountId, name: string) => void
  onReconnect: (name: string) => void
}

interface AccountGroupProps {
  platform: 'facebook' | 'instagram' | 'threads'
  title: string
  description: string
  onAdd: (name: string) => void
  children: ReactNode
}

const ACCOUNT_DETAILS: Record<AccountId, AccountDetail> = {
  facebookPage: {
    id: 'facebookPage',
    platform: 'Facebook',
    name: 'Cửa hàng Hoa Tươi Đà Lạt',
    username: 'Cửa hàng Hoa Tươi Đà Lạt',
    avatar: 'H',
    avatarColor: '#c82456',
    category: 'Hoa tươi',
    accountType: 'Facebook Page',
    loginMethod: 'Đăng nhập bằng Facebook',
    externalId: '104928376150234',
    connectedDate: '12/10/2026',
    connectedBy: 'hoa@hoatuoidalat.vn',
    tokenDays: 5,
    tokenTotalDays: 60,
    expires: '03/12/2026',
    lastSynced: 'Hôm nay, 08:42',
    postCount: 12,
    postLimit: 100,
    caption: 'Hoa Tươi Đà Lạt, giao nhanh trong ngày. Đặt hàng qua inbox hoặc hotline.',
    hashtags: '#hoatuoi #dalat #hoadep',
    scopes: [
      { name: 'pages_show_list', description: 'Xem danh sách Trang được quản lý.' },
      { name: 'pages_read_engagement', description: 'Đọc thông tin và tương tác trên Trang.' },
      { name: 'pages_manage_posts', description: 'Đăng và quản lý bài viết trên Trang.' },
    ],
  },
  instagramFlower: {
    id: 'instagramFlower',
    platform: 'Instagram',
    name: '@hoatuoi.dalat',
    username: '@hoatuoi.dalat',
    avatar: 'H',
    avatarColor: '#c82456',
    category: 'Hoa tươi',
    accountType: 'Business',
    loginMethod: 'Đăng nhập bằng Instagram',
    externalId: '17841405822304914',
    connectedDate: '16/11/2026',
    connectedBy: 'hoa@hoatuoidalat.vn',
    tokenDays: 48,
    tokenTotalDays: 60,
    expires: '15/01/2027',
    lastSynced: 'Hôm nay, 08:42',
    postCount: 12,
    postLimit: 100,
    caption: 'Hoa Tươi Đà Lạt, giao nhanh trong ngày. Đặt hàng qua inbox hoặc hotline.',
    hashtags: '#hoatuoi #dalat #hoadep',
    scopes: [
      {
        name: 'instagram_business_basic',
        description: 'Xem thông tin cơ bản của tài khoản.',
      },
      {
        name: 'instagram_business_content_publish',
        description: 'Đăng ảnh, video, reels và carousel.',
      },
    ],
  },
  instagramPlants: {
    id: 'instagramPlants',
    platform: 'Instagram',
    name: '@chaucay.dalat',
    username: '@chaucay.dalat',
    avatar: 'C',
    avatarColor: '#21823c',
    category: 'Chậu cây',
    accountType: 'Business',
    loginMethod: 'Đăng nhập bằng Instagram',
    externalId: '17841405822304915',
    connectedDate: '18/11/2026',
    connectedBy: 'hoa@hoatuoidalat.vn',
    tokenDays: 58,
    tokenTotalDays: 60,
    expires: '02/02/2027',
    lastSynced: 'Hôm nay, 08:10',
    postCount: 3,
    postLimit: 100,
    caption: 'Chậu cây và quà xanh từ Đà Lạt.',
    hashtags: '#chaucay #cayxanh #dalat',
    scopes: [
      {
        name: 'instagram_business_basic',
        description: 'Xem thông tin cơ bản của tài khoản.',
      },
      {
        name: 'instagram_business_content_publish',
        description: 'Đăng ảnh, video, reels và carousel.',
      },
    ],
  },
  threadsFlower: {
    id: 'threadsFlower',
    platform: 'Threads',
    name: '@hoatuoi.dalat',
    username: '@hoatuoi.dalat',
    avatar: 'H',
    avatarColor: '#c82456',
    category: 'Hoa tươi',
    accountType: 'Threads',
    loginMethod: 'Đăng nhập bằng Instagram',
    externalId: 'threads-hoatuoi-dalat',
    connectedDate: '20/11/2026',
    connectedBy: 'hoa@hoatuoidalat.vn',
    tokenDays: 50,
    tokenTotalDays: 60,
    expires: '27/01/2027',
    lastSynced: 'Hôm nay, 08:20',
    postCount: 5,
    postLimit: 250,
    caption: 'Chia sẻ những điều nhỏ xinh từ tiệm hoa Đà Lạt.',
    hashtags: '#hoatuoi #dalat',
    scopes: [
      { name: 'threads_basic', description: 'Xem thông tin cơ bản của tài khoản.' },
      { name: 'threads_content_publish', description: 'Đăng nội dung lên Threads.' },
    ],
  },
  threadsPlants: {
    id: 'threadsPlants',
    platform: 'Threads',
    name: '@chaucay.dalat',
    username: '@chaucay.dalat',
    avatar: 'C',
    avatarColor: '#21823c',
    category: 'Chậu cây',
    accountType: 'Threads',
    loginMethod: 'Đăng nhập bằng Instagram',
    externalId: 'threads-chaucay-dalat',
    connectedDate: '22/11/2026',
    connectedBy: 'hoa@hoatuoidalat.vn',
    tokenDays: 0,
    tokenTotalDays: 60,
    expires: '02/02/2027',
    lastSynced: 'Hôm qua, 18:25',
    postCount: 3,
    postLimit: 250,
    caption: 'Chia sẻ góc xanh và mẹo chăm cây.',
    hashtags: '#chaucay #cayxanh',
    scopes: [
      { name: 'threads_basic', description: 'Xem thông tin cơ bản của tài khoản.' },
      { name: 'threads_content_publish', description: 'Đăng nội dung lên Threads.' },
    ],
  },
}

function AccountGroup({
  platform,
  title,
  description,
  onAdd,
  children,
}: AccountGroupProps) {
  return (
    <Card className={`account-group account-group-${platform}`} bordered>
      <div className="account-group-heading">
        <div className={`social-icon social-icon-${platform}`}>
          {platform === 'facebook' ? (
            <FacebookFilled />
          ) : platform === 'instagram' ? (
            <InstagramOutlined />
          ) : (
            <span>@</span>
          )}
        </div>
        <div className="account-group-title">
          <Text className="account-name">{title}</Text>
          <Text className="account-group-description">{description}</Text>
        </div>
        <Button
          className="add-account-button"
          icon={<PlusOutlined />}
          onClick={() => onAdd(title)}
        >
          Thêm tài khoản
        </Button>
      </div>
      <div className="account-group-rows">{children}</div>
    </Card>
  )
}

function AccountRow({
  id,
  status,
  avatar,
  avatarColor,
  name,
  category,
  isDefault = false,
  details,
  notice,
  onViewDetails,
  onDisconnect,
  onReconnect,
}: AccountRowProps) {
  const statusLabel = {
    connected: 'Đã kết nối',
    expiring: 'Token sắp hết hạn',
    revoked: 'Token bị thu hồi',
    disconnected: 'Chưa kết nối',
  }[status]
  const statusColor = {
    connected: 'success',
    expiring: 'orange',
    revoked: 'red',
    disconnected: 'default',
  }[status]
  return (
    <div className="social-account-row">
      <div
        className="account-detail-trigger"
        role="button"
        tabIndex={0}
        aria-label={`Xem chi tiết tài khoản ${name}`}
        onClick={() => onViewDetails(id)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onViewDetails(id)
          }
        }}
      >
        <div className="account-avatar" style={{ backgroundColor: avatarColor }}>
          {avatar}
        </div>
        <div className="social-account-content">
          <div className="social-account-title">
            <Text className="social-account-name">{name}</Text>
            <Tag
              className="account-label-tag"
              color={category === 'Hoa tươi' ? 'geekblue' : 'cyan'}
            >
              {category}
            </Tag>
            {isDefault && (
              <Tag className="account-label-tag" color="default">
                Mặc định
              </Tag>
            )}
            <Tag className="account-label-tag" color={statusColor}>
              {statusLabel}
            </Tag>
          </div>
          <Text className="social-account-details">{details}</Text>
          {notice && <Text className="social-account-notice">{notice}</Text>}
        </div>
      </div>
      <div className="social-account-actions">
        {status !== 'connected' && (
          <Button
            type="primary"
            onClick={() => onReconnect(name)}
          >
            {status === 'disconnected' ? 'Kết nối' : 'Kết nối lại'}
          </Button>
        )}
        {status !== 'disconnected' && (
          <Button onClick={() => onDisconnect(id, name)}>
            Ngắt kết nối
          </Button>
        )}
      </div>
    </div>
  )
}

export function ShopeeApiSettingsPage() {
  const { message } = AntdApp.useApp()
  const [accountStatuses, setAccountStatuses] = useState<Record<AccountId, AccountStatus>>({
    facebookPage: 'expiring',
    instagramFlower: 'connected',
    instagramPlants: 'connected',
    threadsFlower: 'connected',
    threadsPlants: 'revoked',
  })
  const [accountPreferences, setAccountPreferences] = useState<
    Record<AccountId, AccountPreferences>
  >({
    facebookPage: {
      caption: ACCOUNT_DETAILS.facebookPage.caption,
      hashtags: ACCOUNT_DETAILS.facebookPage.hashtags,
      autoRefresh: true,
    },
    instagramFlower: {
      caption: ACCOUNT_DETAILS.instagramFlower.caption,
      hashtags: ACCOUNT_DETAILS.instagramFlower.hashtags,
      autoRefresh: true,
    },
    instagramPlants: {
      caption: ACCOUNT_DETAILS.instagramPlants.caption,
      hashtags: ACCOUNT_DETAILS.instagramPlants.hashtags,
      autoRefresh: true,
    },
    threadsFlower: {
      caption: ACCOUNT_DETAILS.threadsFlower.caption,
      hashtags: ACCOUNT_DETAILS.threadsFlower.hashtags,
      autoRefresh: true,
    },
    threadsPlants: {
      caption: ACCOUNT_DETAILS.threadsPlants.caption,
      hashtags: ACCOUNT_DETAILS.threadsPlants.hashtags,
      autoRefresh: true,
    },
  })
  const [selectedAccountId, setSelectedAccountId] = useState<AccountId | null>(null)
  const selectedAccount =
    selectedAccountId === null ? null : ACCOUNT_DETAILS[selectedAccountId]

  const facebookConnected = accountStatuses.facebookPage !== 'disconnected'
  const instagramConnected =
    accountStatuses.instagramFlower !== 'disconnected' ||
    accountStatuses.instagramPlants !== 'disconnected'
  const threadsConnected =
    accountStatuses.threadsFlower !== 'disconnected' ||
    accountStatuses.threadsPlants !== 'disconnected'
  const reconnectCount = Object.values(accountStatuses).filter(
    (status) => status === 'expiring' || status === 'revoked',
  ).length

  const confirmDisconnect = (
    id: AccountId,
    name: string,
    onDisconnected?: () => void,
  ) => {
    Modal.confirm({
      title: `Ngắt kết nối ${name}?`,
      content: 'Các bài đăng đã lên lịch vẫn được giữ nguyên.',
      okText: 'Ngắt kết nối',
      cancelText: 'Hủy',
      okButtonProps: { danger: true },
      onOk: () => {
        setAccountStatuses((current) => ({ ...current, [id]: 'disconnected' }))
        message.success(`Đã ngắt kết nối ${name}`)
        onDisconnected?.()
      },
    })
  }

  const handleReconnect = (name: string) => {
    message.info(`Mở luồng OAuth để kết nối hoặc xác thực lại tài khoản ${name}.`)
  }

  const handleAddAccount = (platform: string) => {
    message.info(`Mở luồng OAuth để thêm tài khoản ${platform}.`)
  }

  const handleRefreshToken = (account: AccountDetail) => {
    message.info(`Mở yêu cầu làm mới token cho ${account.username}.`)
  }

  return (
    <main className="social-settings-page">
      <header className="settings-page-header">
        <Text className="settings-intro">
          Kết nối các mạng xã hội để đăng bài tự động. Bạn không cần nhập mật khẩu,
          chỉ cần cấp quyền trên trang của Meta.
        </Text>
      </header>

      <section className="connection-stats" aria-label="Tổng quan kết nối">
        <Card className="stat-card">
          <Text className="stat-label">Đã kết nối</Text>
          <Text className="stat-value">
            {Number(facebookConnected) + Number(instagramConnected) + Number(threadsConnected)} / 3
          </Text>
        </Card>
        <Card className="stat-card">
          <Text className="stat-label">Cần kết nối lại</Text>
          <Text className="stat-value stat-warning">{reconnectCount}</Text>
        </Card>
        <Card className="stat-card">
          <Text className="stat-label">Bài đăng hôm nay</Text>
          <Text className="stat-value">12</Text>
        </Card>
      </section>

      <section className="accounts-list" aria-label="Tài khoản mạng xã hội">
        <AccountGroup
          platform="facebook"
          title="Facebook Page"
          description="1 trang"
          onAdd={handleAddAccount}
        >
          <AccountRow
            id="facebookPage"
            status={accountStatuses.facebookPage}
            avatar="H"
            avatarColor="#c82456"
            name="Cửa hàng Hoa Tươi Đà Lạt"
            category="Hoa tươi"
            isDefault
            details="ID 104928376150234 · Hết hạn 03/12/2026 · Đồng bộ bài hôm nay, 08:42"
            onViewDetails={setSelectedAccountId}
            onDisconnect={confirmDisconnect}
            onReconnect={handleReconnect}
          />
        </AccountGroup>
        <AccountGroup
          platform="instagram"
          title="Instagram"
          description="2 tài khoản · Business"
          onAdd={handleAddAccount}
        >
          <AccountRow
            id="instagramFlower"
            status={accountStatuses.instagramFlower}
            avatar="H"
            avatarColor="#c82456"
            name="@hoatuoi.dalat"
            category="Hoa tươi"
            isDefault
            details="Hết hạn 15/01/2027 · Đã đăng 12/100 bài trong 24 giờ"
            onViewDetails={setSelectedAccountId}
            onDisconnect={confirmDisconnect}
            onReconnect={handleReconnect}
          />
          <AccountRow
            id="instagramPlants"
            status={accountStatuses.instagramPlants}
            avatar="C"
            avatarColor="#21823c"
            name="@chaucay.dalat"
            category="Chậu cây"
            details="Hết hạn 02/02/2027 · Đã đăng 3/100 bài trong 24 giờ"
            onViewDetails={setSelectedAccountId}
            onDisconnect={confirmDisconnect}
            onReconnect={handleReconnect}
          />
        </AccountGroup>
        <AccountGroup
          platform="threads"
          title="Threads"
          description="2 tài khoản"
          onAdd={handleAddAccount}
        >
          <AccountRow
            id="threadsFlower"
            status={accountStatuses.threadsFlower}
            avatar="H"
            avatarColor="#c82456"
            name="@hoatuoi.dalat"
            category="Hoa tươi"
            isDefault
            details="Hết hạn 27/01/2027 · Đã đăng 5/250 bài trong 24 giờ"
            onViewDetails={setSelectedAccountId}
            onDisconnect={confirmDisconnect}
            onReconnect={handleReconnect}
          />
          <AccountRow
            id="threadsPlants"
            status={accountStatuses.threadsPlants}
            avatar="C"
            avatarColor="#21823c"
            name="@chaucay.dalat"
            category="Chậu cây"
            details="Hết hạn 02/02/2027 · Token không hợp lệ"
            notice="Bạn đã đổi mật khẩu hoặc gỡ quyền bên Threads. Cần kết nối lại để tiếp tục tự động."
            onViewDetails={setSelectedAccountId}
            onDisconnect={confirmDisconnect}
            onReconnect={handleReconnect}
          />
        </AccountGroup>
      </section>

      <Card className="preferences-card">
        <Text className="section-title">Tùy chọn đăng bài</Text>
        <div className="preferences-list">
          <Checkbox defaultChecked>Tự động làm mới token trước khi hết hạn</Checkbox>
          <Checkbox defaultChecked>Gửi email khi token sắp hết hạn hoặc bị lỗi</Checkbox>
          <Checkbox>Gắn nhãn nội dung do AI tạo cho mọi bài đăng</Checkbox>
        </div>
      </Card>

      <Card className="activity-card">
        <Text className="section-title">Hoạt động gần đây</Text>
        <div className="activity-list">
          <Activity time="Hôm nay, 08:42" platform="Facebook" text="Cảnh báo token còn 5 ngày" />
          <Activity time="Hôm nay, 07:15" platform="Instagram" text="Đăng thành công 1 ảnh" />
          <Activity time="Hôm qua, 19:30" platform="Facebook" text="Đăng thành công 1 bài viết" />
          <Activity time="26/11, 10:05" platform="Instagram" text="Làm mới token thành công" />
        </div>
      </Card>

      <div className="privacy-note">
        <LockOutlined />
        <Text>
          Chúng tôi không lưu mật khẩu của bạn. Bạn có thể ngắt kết nối bất cứ lúc nào,
          các bài đã đăng vẫn được giữ nguyên trên mạng xã hội.
        </Text>
        <CheckCircleFilled className="privacy-check" />
      </div>

      <AccountDetailsModal
        account={selectedAccount}
        status={selectedAccount ? accountStatuses[selectedAccount.id] : null}
        preferences={selectedAccount ? accountPreferences[selectedAccount.id] : null}
        onClose={() => setSelectedAccountId(null)}
        onRefreshToken={handleRefreshToken}
        onDisconnect={(id, name) =>
          confirmDisconnect(id, name, () => setSelectedAccountId(null))
        }
        onSave={(id, preferences) => {
          setAccountPreferences((current) => ({
            ...current,
            [id]: preferences,
          }))
          message.success('Đã lưu cài đặt đăng bài cho tài khoản.')
        }}
      />
    </main>
  )
}

function Activity({
  time,
  platform,
  text,
}: {
  time: string
  platform: string
  text: string
}) {
  return (
    <div className="activity-row">
      <Text className="activity-time">{time}</Text>
      <Text className="activity-platform">{platform}</Text>
      <Text className="activity-text">{text}</Text>
    </div>
  )
}
