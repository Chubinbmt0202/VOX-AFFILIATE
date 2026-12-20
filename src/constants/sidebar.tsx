import type { ReactNode } from 'react'
import type { MenuProps } from 'antd'
import {
  AppstoreOutlined,
  BarChartOutlined,
  CalendarOutlined,
  SlidersOutlined,
} from '@ant-design/icons'

export const DEFAULT_SIDEBAR_KEY = 'dashboard'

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
    ],
  },
  {
    type: 'group',
    label: 'PHÂN PHỐI ĐA KÊNH',
    children: [
      {
        key: 'auto-schedule',
        icon: <CalendarOutlined />,
        label: 'Đăng bài',
      },
      {
        key: 'post-analyst',
        icon: <CalendarOutlined />,
        label: 'Phân tích bài đăng',
      },
      {
        key: 'channel-analytics',
        icon: <BarChartOutlined />,
        label: 'Phân tích kênh',
      },
    ],
  },
  {
    type: 'group',
    label: 'TÀI CHÍNH & HẠ TẦNG',
    children: [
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
