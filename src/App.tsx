import { ConfigProvider } from 'antd'
import { MainLayout } from './components/layout/MainLayout'

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#ff5e1a',
          borderRadius: 4,
          fontFamily:
            "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        },
      }}
    >
      <MainLayout />
    </ConfigProvider>
  )
}

export default App
