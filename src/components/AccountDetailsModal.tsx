import { useState } from 'react'
import {
  Button,
  Card,
  Checkbox,
  Input,
  Modal,
  Progress,
  Tag,
  Typography,
} from 'antd'
import { ReloadOutlined } from '@ant-design/icons'

const { Text } = Typography

export type AccountId =
  | 'facebookPage'
  | 'instagramFlower'
  | 'instagramPlants'
  | 'threadsFlower'
  | 'threadsPlants'

export type AccountStatus = 'connected' | 'expiring' | 'revoked' | 'disconnected'

export interface AccountDetail {
  id: AccountId
  platform: string
  name: string
  username: string
  avatar: string
  avatarColor: string
  category: string
  accountType: string
  loginMethod: string
  externalId: string
  connectedDate: string
  connectedBy: string
  tokenDays: number
  tokenTotalDays: number
  expires: string
  lastSynced: string
  postCount: number
  postLimit: number
  caption: string
  hashtags: string
  scopes: { name: string; description: string }[]
}

export interface AccountPreferences {
  caption: string
  hashtags: string
  autoRefresh: boolean
}

interface AccountDetailsModalProps {
  account: AccountDetail | null
  status: AccountStatus | null
  preferences: AccountPreferences | null
  onClose: () => void
  onRefreshToken: (account: AccountDetail) => void
  onDisconnect: (id: AccountId, name: string) => void
  onSave: (id: AccountId, preferences: AccountPreferences) => void
}

interface AccountDetailsContentProps {
  account: AccountDetail
  status: AccountStatus
  preferences: AccountPreferences
  onRefreshToken: (account: AccountDetail) => void
  onDisconnect: (id: AccountId, name: string) => void
  onSave: (preferences: AccountPreferences) => void
}

export function AccountDetailsModal({
  account,
  status,
  preferences,
  onClose,
  onRefreshToken,
  onDisconnect,
  onSave,
}: AccountDetailsModalProps) {
  return (
    <Modal
      open={account !== null}
      onCancel={onClose}
      footer={null}
      width={920}
      centered
      className="account-details-modal"
      destroyOnHidden
    >
      {account && status && preferences && (
        <AccountDetailsContent
          key={account.id}
          account={account}
          status={status}
          preferences={preferences}
          onRefreshToken={onRefreshToken}
          onDisconnect={onDisconnect}
          onSave={(accountPreferences) => onSave(account.id, accountPreferences)}
        />
      )}
    </Modal>
  )
}

function AccountDetailsContent({
  account,
  status,
  preferences,
  onRefreshToken,
  onDisconnect,
  onSave,
}: AccountDetailsContentProps) {
  const [caption, setCaption] = useState(preferences.caption)
  const [hashtags, setHashtags] = useState(preferences.hashtags)
  const [autoRefresh, setAutoRefresh] = useState(preferences.autoRefresh)
  const statusLabel = {
    connected: 'Đã kết nối',
    expiring: 'Token sắp hết hạn',
    revoked: 'Cần kết nối lại',
    disconnected: 'Chưa kết nối',
  }[status]
  const statusColor = {
    connected: 'success',
    expiring: 'orange',
    revoked: 'red',
    disconnected: 'default',
  }[status]
  const tokenProgress = Math.round(
    (account.tokenDays / account.tokenTotalDays) * 100,
  )
  const isDefault =
    account.id === 'facebookPage' ||
    account.id === 'instagramFlower' ||
    account.id === 'threadsFlower'

  return (
    <div className="account-detail-modal-content">
      <div className="detail-account-header">
        <div
          className="account-avatar detail-account-avatar"
          style={{ backgroundColor: account.avatarColor }}
        >
          {account.avatar}
        </div>
        <div className="detail-account-heading">
          <Text className="detail-account-name">{account.username}</Text>
          <div className="detail-account-tags">
            <Tag color={account.platform === 'Instagram' ? 'magenta' : 'blue'}>
              {account.platform}
            </Tag>
            <Tag>{account.accountType}</Tag>
            <Tag color={account.category === 'Hoa tươi' ? 'geekblue' : 'cyan'}>
              {account.category}
            </Tag>
            {isDefault && <Tag>Mặc định</Tag>}
            <Tag color={statusColor}>{statusLabel}</Tag>
          </div>
          <Text className="detail-account-summary">
            {account.platform === 'Instagram'
              ? 'Hoa Tươi Đà Lạt · 2.481 người theo dõi · 318 bài viết'
              : `${account.name} · Tài khoản ${account.accountType}`}
          </Text>
        </div>
        <Button
          icon={<ReloadOutlined />}
          onClick={() => onRefreshToken(account)}
        >
          Làm mới token
        </Button>
      </div>

      <div className="account-detail-modal-grid">
        <div className="detail-main-column">
          <Card className="detail-panel">
            <Text className="detail-panel-title">Thông tin tài khoản</Text>
            <div className="detail-fields-grid">
              <DetailField label="Tên người dùng" value={account.username} />
              <DetailField
                label={
                  account.platform === 'Facebook'
                    ? 'Page ID'
                    : account.platform === 'Threads'
                      ? 'Threads ID'
                      : 'Instagram ID'
                }
                value={account.externalId}
              />
              <DetailField label="Loại tài khoản" value={account.accountType} />
              <DetailField label="Hình thức đăng nhập" value={account.loginMethod} />
              <DetailField label="Kết nối ngày" value={account.connectedDate} />
              <DetailField label="Người kết nối" value={account.connectedBy} />
            </div>
          </Card>

          <Card className="detail-panel posting-settings-panel">
            <Text className="detail-panel-title">
              Cài đặt đăng bài cho tài khoản này
            </Text>
            <label className="detail-input-label" htmlFor="account-caption">
              Caption mặc định (tùy biến khi soạn bài)
            </label>
            <Input.TextArea
              id="account-caption"
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              rows={2}
            />
            <label className="detail-input-label" htmlFor="account-hashtags">
              Hashtag mặc định
            </label>
            <Input
              id="account-hashtags"
              value={hashtags}
              onChange={(event) => setHashtags(event.target.value)}
            />
            <Button
              type="primary"
              onClick={() => onSave({ caption, hashtags, autoRefresh })}
            >
              Lưu thay đổi
            </Button>
          </Card>
        </div>

        <div className="detail-side-column">
          <Card className="detail-panel">
            <Text className="detail-panel-title">Trạng thái kết nối</Text>
            <div className="detail-token-heading">
              <Text>Token còn hiệu lực</Text>
              <Text strong>
                {account.tokenDays} / {account.tokenTotalDays} ngày
              </Text>
            </div>
            <Progress
              percent={tokenProgress}
              showInfo={false}
              size="small"
              strokeColor="#3158e8"
            />
            <DetailField label="Hết hạn" value={account.expires} />
            <DetailField label="Đồng bộ lần cuối" value={account.lastSynced} />
            <Checkbox
              checked={autoRefresh}
              onChange={(event) => setAutoRefresh(event.target.checked)}
            >
              Tự động làm mới token
            </Checkbox>
          </Card>

          <Card className="detail-panel">
            <Text className="detail-panel-title">Quyền đã cấp</Text>
            <div className="detail-scopes">
              {account.scopes.map((scope) => (
                <div className="detail-scope" key={scope.name}>
                  <Tag color="success">{scope.name}</Tag>
                  <Text>{scope.description}</Text>
                </div>
              ))}
            </div>
          </Card>

          <Card className="detail-panel">
            <Text className="detail-panel-title">Giới hạn đăng bài</Text>
            <div className="detail-token-heading">
              <Text>Trong 24 giờ gần nhất</Text>
              <Text strong>
                {account.postCount} / {account.postLimit} bài
              </Text>
            </div>
            <Progress
              percent={Math.round((account.postCount / account.postLimit) * 100)}
              showInfo={false}
              size="small"
              strokeColor="#3158e8"
            />
            <Text className="detail-limit-note">
              Còn {Math.max(account.postLimit - account.postCount, 0)} bài. Hạn mức
              tính theo khoảng 24 giờ trượt.
            </Text>
          </Card>

          <Card className="detail-panel disconnect-panel">
            <Text className="detail-panel-title">Ngắt kết nối</Text>
            <Text className="disconnect-description">
              Có 1 bài đã hẹn giờ sẽ bị hủy. Các bài đã đăng vẫn giữ nguyên trên
              {` ${account.platform}.`}
            </Text>
            <Button
              danger
              block
              onClick={() => onDisconnect(account.id, account.name)}
            >
              Ngắt kết nối tài khoản
            </Button>
          </Card>
        </div>
      </div>
    </div>
  )
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div className="detail-field">
      <Text>{label}</Text>
      <Text strong>{value}</Text>
    </div>
  )
}
