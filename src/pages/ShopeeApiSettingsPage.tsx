import './ShopeeApiSettingsPage.css'
import { useEffect, useState } from 'react'
import {
  App as AntdApp,
  Button,
  Card,
  Empty,
  Spin,
  Tag,
  Typography,
} from 'antd'
import type { ReactNode } from 'react'
import {
  FacebookFilled,
  InstagramOutlined,
  PlusOutlined,
} from '@ant-design/icons'
import { getAccessToken } from '../authToken'

const { Text } = Typography

interface ThreadsConnectedAccount {
  id: string
  platform: string
  externalAccountId: string
  externalAccountName: string
  tokenExpiresAt?: string
}

interface ThreadsConnection {
  id: string
  status: string
  provider: string
  tokenExpiresAt: string
  scopes: string[]
  accounts: ThreadsConnectedAccount[]
}

interface ThreadsConnectionsResponse {
  connections: ThreadsConnection[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isThreadsConnectionsResponse(
  value: unknown,
): value is ThreadsConnectionsResponse {
  return (
    isRecord(value) &&
    Array.isArray(value.connections) &&
    value.connections.every((connection) => {
      if (
        !isRecord(connection) ||
        typeof connection.id !== 'string' ||
        typeof connection.status !== 'string' ||
        typeof connection.provider !== 'string' ||
        typeof connection.tokenExpiresAt !== 'string' ||
        !Array.isArray(connection.scopes) ||
        !connection.scopes.every((scope) => typeof scope === 'string') ||
        !Array.isArray(connection.accounts)
      ) {
        return false
      }

      return connection.accounts.every(
        (account) =>
          isRecord(account) &&
          typeof account.id === 'string' &&
          typeof account.platform === 'string' &&
          typeof account.externalAccountId === 'string' &&
          typeof account.externalAccountName === 'string' &&
          (!('tokenExpiresAt' in account) ||
            typeof account.tokenExpiresAt === 'string'),
      )
    })
  )
}

function isThreadsConnectionActive(status: string): boolean {
  return status.toUpperCase() === 'ACTIVE' || status.toUpperCase() === 'CONNECTED'
}

function formatTokenExpiry(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('vi-VN')
}

interface AccountGroupProps {
  platform: 'facebook' | 'instagram' | 'threads'
  title: string
  description: string
  onAdd?: (name: string) => void
  children: ReactNode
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
        {onAdd && (
          <Button
            className="add-account-button"
            icon={<PlusOutlined />}
            onClick={() => onAdd(title)}
          >
            Thêm tài khoản
          </Button>
        )}
      </div>
      <div className="account-group-rows">{children}</div>
    </Card>
  )
}

export function ShopeeApiSettingsPage() {
  const { message } = AntdApp.useApp()
  const [threadsConnections, setThreadsConnections] = useState<ThreadsConnection[]>([])
  const [threadsLoading, setThreadsLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    const callbackCompleted =
      new URLSearchParams(window.location.search).get('threads') === 'connected'

    const loadThreadsConnections = async () => {
      try {
        const accessToken = getAccessToken()
        if (!accessToken) {
          throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
        }

        const response = await fetch('http://localhost:8080/api/meta/connections', {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Không thể tải tài khoản Threads (${response.status}).`)
        }

        const responseBody: unknown = await response.json()
        if (!isThreadsConnectionsResponse(responseBody)) {
          throw new Error('Phản hồi danh sách tài khoản Threads không hợp lệ.')
        }

        setThreadsConnections(responseBody.connections)
        if (callbackCompleted) {
          if (responseBody.connections.length > 0) {
            message.success('Đã kết nối tài khoản Threads thành công.')
          }
          window.history.replaceState(null, '', window.location.pathname)
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }
        message.error(
          error instanceof Error
            ? error.message
            : 'Không thể tải tài khoản Threads. Vui lòng thử lại.',
        )
      } finally {
        if (!controller.signal.aborted) {
          setThreadsLoading(false)
        }
      }
    }

    void loadThreadsConnections()
    return () => controller.abort()
  }, [message])

  const threadsAccounts = threadsConnections.flatMap((connection) =>
    connection.accounts.map((account) => ({
      ...account,
      connectionId: connection.id,
      connectionStatus: connection.status,
      tokenExpiresAt: account.tokenExpiresAt ?? connection.tokenExpiresAt,
      scopes: connection.scopes,
    })),
  )

  const handleAddAccount = async (platform: string) => {
    if (platform !== 'Threads') {
      message.info(`Kết nối ${platform} chưa được tích hợp.`)
      return
    }

    let accessToken: string | null
    try {
      accessToken = getAccessToken()
    } catch {
      message.error('Không thể đọc phiên đăng nhập. Vui lòng tải lại trang.')
      return
    }

    if (!accessToken) {
      message.error('Không tìm thấy access token. Vui lòng đăng nhập lại.')
      return
    }

    try {
      const response = await fetch('http://localhost:8080/api/meta/connect', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })
      const responseBody: unknown = await response.json()

      console.log('Threads connect API response:', responseBody)

      if (!response.ok) {
        message.error(`Không thể kết nối Threads (${response.status}).`)
        return
      }

      if (
        typeof responseBody !== 'object' ||
        responseBody === null ||
        !('authorizationUrl' in responseBody) ||
        typeof responseBody.authorizationUrl !== 'string'
      ) {
        message.error('Phản hồi kết nối Threads không có authorizationUrl hợp lệ.')
        return
      }

      let authorizationUrl: URL
      try {
        authorizationUrl = new URL(responseBody.authorizationUrl)
      } catch {
        message.error('Địa chỉ xác thực Threads không hợp lệ.')
        return
      }

      if (
        authorizationUrl.protocol !== 'https:' ||
        (authorizationUrl.hostname !== 'threads.net' &&
          !authorizationUrl.hostname.endsWith('.threads.net'))
      ) {
        message.error('Địa chỉ xác thực không thuộc Threads.')
        return
      }

      window.location.assign(responseBody.authorizationUrl)
    } catch {
      message.error('Không thể kết nối máy chủ hoặc đọc phản hồi. Vui lòng thử lại.')
    }
  }

  return (
    <main className="social-settings-page">
      <header className="settings-page-header">
        <Text className="settings-intro">
          Thông tin tài khoản được hiển thị sau khi kết nối thành công với nền tảng.
        </Text>
      </header>

      <section className="accounts-list" aria-label="Tài khoản mạng xã hội">
        <AccountGroup
          platform="facebook"
          title="Facebook Page"
          description="Chưa có dữ liệu"
        >
          <Empty
            className="threads-accounts-state"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Chưa có dữ liệu tài khoản Facebook"
          />
        </AccountGroup>
        <AccountGroup
          platform="instagram"
          title="Instagram"
          description="Chưa có dữ liệu"
        >
          <Empty
            className="threads-accounts-state"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Chưa có dữ liệu tài khoản Instagram"
          />
        </AccountGroup>
        <AccountGroup
          platform="threads"
          title="Threads"
          description={
            threadsLoading
              ? 'Đang tải tài khoản...'
              : `${threadsAccounts.length} tài khoản`
          }
          onAdd={handleAddAccount}
        >
          {threadsLoading ? (
            <div className="threads-accounts-state">
              <Spin size="small" />
            </div>
          ) : threadsAccounts.length > 0 ? (
            threadsAccounts.map((account) => (
              <div
                className="social-account-row"
                key={`${account.connectionId}-${account.id}`}
              >
                <div
                  className="account-avatar"
                  style={{ backgroundColor: '#1e222b' }}
                  aria-hidden="true"
                >
                  {account.externalAccountName.replace(/^@/, '').slice(0, 1).toUpperCase() || '@'}
                </div>
                <div className="social-account-content">
                  <div className="social-account-title">
                    <Text className="social-account-name">
                      {account.externalAccountName}
                    </Text>
                    <Tag className="account-label-tag" color="default">
                      Threads
                    </Tag>
                    <Tag
                      className="account-label-tag"
                      color={
                        isThreadsConnectionActive(account.connectionStatus)
                          ? 'success'
                          : 'red'
                      }
                    >
                      {isThreadsConnectionActive(account.connectionStatus)
                        ? 'Đã kết nối'
                        : 'Cần kết nối lại'}
                    </Tag>
                  </div>
                  <Text className="social-account-details">
                    ID {account.externalAccountId} · Hết hạn{' '}
                    {formatTokenExpiry(account.tokenExpiresAt)}
                  </Text>
                  <Text className="social-account-details">
                    Quyền: {account.scopes.join(', ')}
                  </Text>
                </div>
              </div>
            ))
          ) : (
            <Empty
              className="threads-accounts-state"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="Chưa có tài khoản Threads được kết nối"
            />
          )}
        </AccountGroup>
      </section>

    </main>
  )
}
