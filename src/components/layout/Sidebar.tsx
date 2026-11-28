import { Layout, Menu } from 'antd'
import voxLogo from '../../assets/vox-logo.png'
import { SIDEBAR_MENU_ITEMS } from '../../constants/sidebar'

const { Sider } = Layout

export interface SidebarProps {
  selectedKey: string
  onSelect: (key: string) => void
  collapsed?: boolean
  onCollapse?: (collapsed: boolean) => void
}

export function Sidebar({
  selectedKey,
  onSelect,
  collapsed = false,
  onCollapse,
}: SidebarProps) {
  return (
    <Sider
      width={240}
      collapsedWidth={0}
      breakpoint="lg"
      collapsed={collapsed}
      onCollapse={onCollapse}
      trigger={null}
      theme="light"
      style={{
        background: '#ffffff',
        borderRight: '1px solid #eef0f3',
        height: '100vh',
        position: 'sticky',
        top: 0,
        left: 0,
        overflow: 'auto',
      }}
    >
      <div
        style={{
          height: 60,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '0 20px',
          borderBottom: '1px solid #eef0f3',
          position: 'sticky',
          top: 0,
          background: '#ffffff',
          zIndex: 1,
        }}
      >
        <img
          src={voxLogo}
          alt="VOX"
          style={{
            height: 22,
            width: 'auto',
            display: 'block',
            objectFit: 'contain',
          }}
        />
      </div>

      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        onClick={({ key }) => onSelect(key)}
        items={SIDEBAR_MENU_ITEMS}
        className="vox-sidebar-menu"
        style={{ paddingBottom: 20 }}
      />
    </Sider>
  )
}
