import type { ReactNode } from 'react'
import type { MenuProps } from 'antd'
import {
  AimOutlined,
  AppstoreOutlined,
  BarChartOutlined,
  CalendarOutlined,
  ClusterOutlined,
  DesktopOutlined,
  LinkOutlined,
  PlaySquareOutlined,
  RobotOutlined,
  SlidersOutlined,
  WalletOutlined,
} from '@ant-design/icons'

export const DEFAULT_SIDEBAR_KEY = 'deal-hunting'

export const SIDEBAR_MENU_ITEMS: MenuProps['items'] = [
  {
    type: 'group',
    label: 'TỔNG QUAN',
    children: [
      {
        key: 'dashboard',
        icon: <AppstoreOutlined />,
        label: 'Tổng quan điều hành',
      },
      {
        key: 'realtime-funnel',
        icon: <BarChartOutlined />,
        label: 'Báo cáo Realtime & Phễu',
      },
    ],
  },
  {
    type: 'group',
    label: 'NGUỒN HÀNG',
    children: [
      {
        key: 'deal-hunting',
        icon: <AimOutlined />,
        label: 'Săn Deal & Hoa hồng Xtra',
      },
      {
        key: 'link-subid',
        icon: <LinkOutlined />,
        label: 'Quản lý Link & Sub_ID',
      },
    ],
  },
  {
    type: 'group',
    label: 'SẢN XUẤT NỘI DUNG',
    children: [
      {
        key: 'media-library',
        icon: <PlaySquareOutlined />,
        label: 'Kho Media Gốc',
      },
      {
        key: 'ai-batch-render',
        icon: <DesktopOutlined />,
        label: 'Render ảnh sản phẩm',
      },
    ],
  },
  {
    type: 'group',
    label: 'PHÂN PHỐI ĐA KÊNH',
    children: [
      {
        key: 'proxy-matrix',
        icon: <ClusterOutlined />,
        label: 'Quản lý TK & Proxy Matrix',
      },
      {
        key: 'auto-schedule',
        icon: <CalendarOutlined />,
        label: 'Lịch Đăng Bài Tự Động',
      },
      {
        key: 'bot-seeding',
        icon: <RobotOutlined />,
        label: 'Cấu hình Bot & Seeding',
      },
    ],
  },
  {
    type: 'group',
    label: 'TÀI CHÍNH & HẠ TẦNG',
    children: [
      {
        key: 'reconciliation-roi',
        icon: <WalletOutlined />,
        label: 'Đối soát & ROI Ads',
      },
      {
        key: 'shopee-api-settings',
        icon: <SlidersOutlined />,
        label: 'Cài đặt & Liên kết API',
      },
    ],
  },
]

export interface SidebarItemMeta {
  key: string
  label: string
  groupLabel: string
  icon?: ReactNode
}

export function getSidebarItemMeta(key: string): SidebarItemMeta | null {
  for (const group of SIDEBAR_MENU_ITEMS ?? []) {
    if (!group || !('children' in group) || !Array.isArray(group.children)) {
      continue
    }

    const groupLabel = typeof group.label === 'string' ? group.label : ''

    for (const child of group.children) {
      if (child && 'key' in child && child.key === key && 'label' in child) {
        return {
          key: String(child.key),
          label: typeof child.label === 'string' ? child.label : '',
          groupLabel,
          icon: 'icon' in child ? child.icon : undefined,
        }
      }
    }
  }

  return null
}
