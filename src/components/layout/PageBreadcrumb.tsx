import { Breadcrumb } from 'antd'
import type { BreadcrumbProps } from 'antd'
import { getSidebarItemMeta } from '../../constants/sidebar'

export interface PageBreadcrumbProps {
  selectedKey: string
}

export function PageBreadcrumb({ selectedKey }: PageBreadcrumbProps) {
  const activeItem = getSidebarItemMeta(selectedKey)

  const items: BreadcrumbProps['items'] = []

  if (activeItem?.groupLabel) {
    items.push({
      title: activeItem.groupLabel,
    })
  }

  if (activeItem) {
    items.push({
      title: (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            color: '#0f172a',
            fontWeight: 600,
          }}
        >
          <span>{activeItem.label}</span>
        </span>
      ),
    })
  }

  return <Breadcrumb className="vox-breadcrumb" items={items} />
}
