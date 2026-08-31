/**
 * 自带线性图标集：24x24 / stroke=currentColor / 线宽 2，视觉语言对齐
 * Lucide，但零依赖——client bundle 只内联这几个 path，不引入任何
 * 图标包（构建纯度门与模块表都与之无关）。第三方插件注册 PaletteItem
 * 时可传任意同风格 React 组件作为 icon。
 */
import type { ReactNode } from 'react'

export interface PaletteIconProps {
  className?: string
  size?: number
}

function makeIcon(children: ReactNode) {
  return function PaletteIcon({ className, size = 24 }: PaletteIconProps) {
    return (
      <svg
        className={className}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {children}
      </svg>
    )
  }
}

export const SearchIcon = makeIcon(
  <>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </>,
)

export const XIcon = makeIcon(<path d="M18 6 6 18M6 6l12 12" />)

export const PlusIcon = makeIcon(<path d="M12 5v14M5 12h14" />)

export const SparklesIcon = makeIcon(
  <>
    <path d="M11 4.5 12.6 9a2 2 0 0 0 1.2 1.2l4.5 1.6-4.5 1.6a2 2 0 0 0-1.2 1.2L11 19.1l-1.6-4.5a2 2 0 0 0-1.2-1.2L3.7 11.8l4.5-1.6A2 2 0 0 0 9.4 9Z" />
    <path d="M18.5 3.5v4M20.5 5.5h-4" />
  </>,
)

export const CheckCircleIcon = makeIcon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="m8.5 12.5 2.5 2.5 5-5.5" />
  </>,
)

export const ArrowUpRightIcon = makeIcon(<path d="M7 17 17 7M8 7h9v9" />)

export const PinIcon = makeIcon(
  <>
    <path d="M12 17v5" />
    <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
  </>,
)

export const LayoutGridIcon = makeIcon(
  <>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </>,
)

export const ContrastIcon = makeIcon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none" />
  </>,
)

export const ChevronUpIcon = makeIcon(<path d="m18 15-6-6-6 6" />)

export const ChevronDownIcon = makeIcon(<path d="m6 9 6 6 6-6" />)

export const FunnelIcon = makeIcon(<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />)

/** 扫描：放大镜 + 加号——发现页面上可收编的入口。 */
export const ScanSearchIcon = makeIcon(
  <>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
    <path d="M11 8v6M8 11h6" />
  </>,
)

export const WarningIcon = makeIcon(
  <>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </>,
)

export const PencilIcon = makeIcon(
  <>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </>,
)

export const TrashIcon = makeIcon(
  <>
    <path d="M3 6h18" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <path d="M10 11v6M14 11v6" />
  </>,
)

/** 卡片「更多操作」触发器：三个圆点（溢出菜单）。 */
export const MoreIcon = makeIcon(
  <>
    <path d="M5 12h.01" />
    <path d="M12 12h.01" />
    <path d="M19 12h.01" />
  </>,
)
