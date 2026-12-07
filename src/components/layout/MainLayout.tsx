import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Grid, Layout } from 'antd'
import { DEFAULT_SIDEBAR_KEY } from '../../constants/sidebar'
import { ShopeeApiSettingsPage } from '../../pages/ShopeeApiSettingsPage'
import { DealHuntingPage } from '../../pages/DealHuntingPage'
import { LinkSubIdPage } from '../../pages/LinkSubIdPage'
import { MediaLibraryPage } from '../../pages/MediaLibraryPage'
import { RenderProductPage } from '../../pages/RenderProductPage'
import { PublisherPage } from '../../pages/PublisherPage'
import { PostAnalystPage } from '../../pages/PostAnalystPage'
import { ManualPostsPage } from '../../pages/ManualPostsPage'
import { DashboardPage } from '../../pages/DashboardPage'
import type { RenderProductPrefill } from '../../types/renderProduct'
import { HeaderBar } from './HeaderBar'
import { PageBreadcrumb } from './PageBreadcrumb'
import { Sidebar } from './Sidebar'

const { Content } = Layout
const { useBreakpoint } = Grid

export interface MainLayoutProps {
  children?: ReactNode
  onLogout: () => void
}

export function MainLayout({ children, onLogout }: MainLayoutProps) {
  const screens = useBreakpoint()
  const isMobile = screens.lg === false

  const getKeyFromLocation = () => {
    const pathKey = window.location.pathname.replace(/^\/|\/$/g, '')
    return pathKey || DEFAULT_SIDEBAR_KEY
  }

  const [selectedKey, setSelectedKey] = useState(getKeyFromLocation)
  const [collapsed, setCollapsed] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [renderProduct, setRenderProduct] = useState<RenderProductPrefill | null>(null)

  useEffect(() => {
    if (!window.location.pathname.replace(/^\/|\/$/g, '')) {
      window.history.replaceState(null, '', `/${DEFAULT_SIDEBAR_KEY}`)
    }

    const handlePopState = () => {
      const nextKey = getKeyFromLocation()
      setSelectedKey(nextKey)
      if (nextKey !== 'ai-batch-render') {
        setRenderProduct(null)
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const handleSelect = (key: string) => {
    setSelectedKey(key)
    if (key !== 'ai-batch-render') {
      setRenderProduct(null)
    }
    if (window.location.pathname !== `/${key}`) {
      window.history.pushState(null, '', `/${key}`)
    }
    if (isMobile) {
      setCollapsed(true)
    }
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f7fa' }}>
      <Sidebar
        selectedKey={selectedKey}
        onSelect={handleSelect}
        collapsed={collapsed}
        onCollapse={setCollapsed}
      />

      <Layout style={{ background: '#f5f7fa', minWidth: 0 }}>
        <HeaderBar
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          showMenuTrigger={isMobile || collapsed}
          onToggleSidebar={() => setCollapsed((prev) => !prev)}
          onLogout={onLogout}
        />

        <Content
          style={{
            padding: '16px 24px 24px',
            minHeight: 'calc(100vh - 60px)',
          }}
        >
          <PageBreadcrumb selectedKey={selectedKey} />
          <div style={{ marginTop: 16 }}>
            {selectedKey === 'dashboard' ? (
              <DashboardPage />
            ) : selectedKey === 'shopee-api-settings' ? (
              <ShopeeApiSettingsPage />
            ) : selectedKey === 'deal-hunting' ? (
              <DealHuntingPage />
            ) : selectedKey === 'link-subid' ? (
              <LinkSubIdPage
                onRenderProduct={(product) => {
                  setRenderProduct(product)
                  handleSelect('ai-batch-render')
                }}
              />
            ) : selectedKey === 'media-library' ? (
              <MediaLibraryPage />
            ) : selectedKey === 'ai-batch-render' ? (
              <RenderProductPage initialProduct={renderProduct} />
            ) : selectedKey === 'auto-schedule' ? (
              <PublisherPage
                onLogout={onLogout}
                onNavigateToSettings={() => handleSelect('shopee-api-settings')}
              />
            ) : selectedKey === 'post-analyst' ? (
              <PostAnalystPage />
            ) : selectedKey === 'manual-posts' ? (
              <ManualPostsPage />
            ) : (
              children
            )}
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}
