import { useState } from 'react'
import type { ReactNode } from 'react'
import { Grid, Layout } from 'antd'
import { DEFAULT_SIDEBAR_KEY } from '../../constants/sidebar'
import { ShopeeApiSettingsPage } from '../../pages/ShopeeApiSettingsPage'
import { ShopeeXtraCommissionPage } from '../../pages/ShopeeXtraCommissionPage'
import { HeaderBar } from './HeaderBar'
import { PageBreadcrumb } from './PageBreadcrumb'
import { Sidebar } from './Sidebar'

const { Content } = Layout
const { useBreakpoint } = Grid

export interface MainLayoutProps {
  children?: ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  const screens = useBreakpoint()
  const isMobile = screens.lg === false

  const [selectedKey, setSelectedKey] = useState(DEFAULT_SIDEBAR_KEY)
  const [collapsed, setCollapsed] = useState(false)
  const [searchValue, setSearchValue] = useState('')

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f7fa' }}>
      <Sidebar
        selectedKey={selectedKey}
        onSelect={(key) => {
          setSelectedKey(key)
          if (isMobile) {
            setCollapsed(true)
          }
        }}
        collapsed={collapsed}
        onCollapse={setCollapsed}
      />

      <Layout style={{ background: '#f5f7fa', minWidth: 0 }}>
        <HeaderBar
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          showMenuTrigger={isMobile || collapsed}
          onToggleSidebar={() => setCollapsed((prev) => !prev)}
        />

        <Content
          style={{
            padding: '16px 24px 24px',
            minHeight: 'calc(100vh - 60px)',
          }}
        >
          <PageBreadcrumb selectedKey={selectedKey} />
          <div style={{ marginTop: 16 }}>
            {selectedKey === 'shopee-api-settings' ? (
              <ShopeeApiSettingsPage />
            ) : selectedKey === 'deal-hunting' ? (
              <ShopeeXtraCommissionPage />
            ) : (
              children
            )}
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}
