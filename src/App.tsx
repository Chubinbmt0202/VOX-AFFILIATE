import { App as AntdApp, ConfigProvider } from 'antd'
import { useEffect, useState } from 'react'
import { MainLayout } from './components/layout/MainLayout'
import { AuthPage } from './pages/AuthPage'
import { getAccessToken } from './authToken'

function App() {
  const getAuthPath = () => window.location.pathname.replace(/\/+$/, '') || '/'
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(getAccessToken()),
  )
  const [path, setPath] = useState(() => {
    const requestedPath = getAuthPath()
    if (getAccessToken()) {
      return requestedPath === '/' || requestedPath === '/login' || requestedPath === '/register'
        ? '/dashboard'
        : requestedPath
    }
    return requestedPath === '/register' ? '/register' : '/login'
  })

  useEffect(() => {
    const handlePopState = () => {
      const requestedPath = getAuthPath()
      if (isAuthenticated && (requestedPath === '/' || requestedPath === '/login' || requestedPath === '/register')) {
        window.history.replaceState(null, '', '/dashboard')
        setPath('/dashboard')
        return
      }
      if (!isAuthenticated && requestedPath !== '/register') {
        window.history.replaceState(null, '', '/login')
        setPath('/login')
        return
      }
      setPath(requestedPath)
    }

    handlePopState()
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [isAuthenticated])

  const navigate = (nextPath: '/login' | '/register' | '/dashboard') => {
    if (nextPath === '/dashboard') {
      setIsAuthenticated(true)
    }
    window.history.pushState(null, '', nextPath)
    setPath(nextPath)
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    window.history.replaceState(null, '', '/login')
    setPath('/login')
  }

  const authPage = path === '/login'
    ? <AuthPage mode="login" onNavigate={navigate} />
    : path === '/register'
      ? <AuthPage mode="register" onNavigate={navigate} />
      : null

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#ff5e1a',
          colorInfo: '#ff5e1a',
          colorText: '#0f172a',
          colorTextSecondary: '#475569',
          colorTextTertiary: '#64748b',
          colorBorder: '#e2e8f0',
          colorBorderSecondary: '#eef2f6',
          borderRadius: 6,
          borderRadiusSM: 5,
          borderRadiusLG: 8,
          controlHeight: 34,
          controlHeightSM: 28,
          controlHeightLG: 40,
          fontSize: 13,
          fontFamily:
            "'Google Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        },
        components: {
          Button: {
            fontWeight: 500,
            paddingInline: 14,
            paddingInlineSM: 10,
            primaryShadow: '0 2px 6px rgba(255, 94, 26, 0.2)',
          },
          Card: {
            borderRadiusLG: 8,
          },
          Table: {
            headerBg: '#f8fafc',
            headerColor: '#475569',
            borderColor: '#eef2f6',
            cellFontSize: 13,
          },
          Segmented: {
            borderRadius: 6,
            borderRadiusSM: 5,
          },
        },
      }}
    >
      <AntdApp>
        {authPage ?? <MainLayout onLogout={handleLogout} />}
      </AntdApp>
    </ConfigProvider>
  )
}

export default App
