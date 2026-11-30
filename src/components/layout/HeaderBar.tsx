import { useEffect, useRef } from 'react'
import {
  App as AntdApp,
  Avatar,
  Badge,
  Button,
  Divider,
  Dropdown,
  Input,
  Layout,
  Space,
} from 'antd'
import type { InputRef, MenuProps } from 'antd'
import {
  BellOutlined,
  LogoutOutlined,
  MenuOutlined,
  SearchOutlined,
  SettingOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { clearAccessToken, getAccessToken } from '../../authToken'

const { Header } = Layout

export interface HeaderBarProps {
  searchValue?: string
  onSearchChange?: (value: string) => void
  showMenuTrigger?: boolean
  onToggleSidebar?: () => void
  onLogout: () => void
}

const userMenuItems: MenuProps['items'] = [
  {
    key: 'profile',
    icon: <UserOutlined />,
    label: 'Thông tin tài khoản',
  },
  {
    key: 'settings',
    icon: <SettingOutlined />,
    label: 'Cài đặt hệ thống',
  },
  {
    type: 'divider',
  },
  {
    key: 'logout',
    icon: <LogoutOutlined />,
    label: 'Đăng xuất',
    danger: true,
  },
]

export function HeaderBar({
  searchValue,
  onSearchChange,
  showMenuTrigger = false,
  onToggleSidebar,
  onLogout,
}: HeaderBarProps) {
  const { message } = AntdApp.useApp()
  const searchInputRef = useRef<InputRef>(null)

  const handleLogout = async () => {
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

    let response: Response
    try {
      response = await fetch('http://localhost:8080/api/auth/logout', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })
    } catch {
      message.error('Không thể kết nối máy chủ. Vui lòng thử lại.')
      return
    }

    if (!response.ok) {
      const responseBody = await response.text()
      message.error(responseBody || `Đăng xuất thất bại (${response.status}).`)
      return
    }

    try {
      clearAccessToken()
    } catch {
      message.error('Đăng xuất thành công trên máy chủ nhưng không thể xóa token trên thiết bị.')
      return
    }

    message.success('Đăng xuất thành công')
    onLogout()
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <Header
      style={{
        height: 60,
        lineHeight: 'normal',
        background: '#ffffff',
        borderBottom: '1px solid #eef0f3',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        position: 'sticky',
        top: 0,
        zIndex: 10,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flex: 1,
          minWidth: 0,
        }}
      >
        {showMenuTrigger && (
          <Button
            type="text"
            icon={<MenuOutlined />}
            onClick={onToggleSidebar}
            aria-label="Mở menu điều hướng"
            style={{ color: '#475569' }}
          />
        )}

        <Input
          ref={searchInputRef}
          className="vox-header-search"
          value={searchValue}
          onChange={(e) => onSearchChange?.(e.target.value)}
          prefix={<SearchOutlined style={{ color: '#94a3b8', fontSize: 15 }} />}
          placeholder="Tìm kiếm mã SP, Sub_ID, kênh..."
          style={{ maxWidth: 440, width: '100%' }}
        />
      </div>

      <Space size={8} align="center">
        <Badge dot color="#ff5e1a" offset={[-6, 6]}>
          <Button
            type="text"
            shape="circle"
            aria-label="Thông báo"
            icon={<BellOutlined style={{ fontSize: 17, color: '#64748b' }} />}
          />
        </Badge>

        <Divider
          orientation="vertical"
          style={{ height: 22, borderColor: '#e2e8f0', marginInline: 4 }}
        />

        <Dropdown
          menu={{
            items: userMenuItems,
            onClick: ({ key }) => {
              if (key === 'logout') {
                void handleLogout()
              }
            },
          }}
          placement="bottomRight"
          trigger={['click']}
        >
          <div
            role="button"
            tabIndex={0}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
              padding: '4px 6px',
              borderRadius: 4,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                lineHeight: 1.25,
              }}
            >
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#0f172a',
                  whiteSpace: 'nowrap',
                }}
              >
                Võ Trần Trung Anh
              </span>
              <span
                style={{
                  fontSize: 11,
                  color: '#64748b',
                }}
              >
                Admin
              </span>
            </div>

            <Avatar
              size={34}
              icon={<UserOutlined />}
              style={{
                backgroundColor: '#fff1e6',
                color: '#ff5e1a',
                border: '1px solid #ffd8bf',
                flexShrink: 0,
              }}
            />
          </div>
        </Dropdown>
      </Space>
    </Header>
  )
}
