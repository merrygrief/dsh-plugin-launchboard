/**
 * 单个应用卡片：强调色主题经 data-accent → CSS 变量下发（样式见
 * palette.module.css），悬停光晕 / 微动效 / 徽章与快捷键提示。
 * 悬停工具收敛为单个「⋯」溢出菜单（v1.8 的五个并排小键太拥挤）：
 * 置顶 / 上移 / 下移对所有卡片可用（插件卡片的决定写入布局记录），
 * 编辑 / 删除仅文件目录条目（metadata.stored，含自定义新卡）可用
 * ——编辑与删除实时固化回 JSON 文件。菜单经 document 级
 * pointerdown 捕获关闭（点卡片外任意处）；Esc 走全局捷径直接收起
 * 整个面板，菜单随之消亡。
 * 键盘网格导航：data-card-id + focused 态实现 roving tabindex
 * （同一时刻网格里只有一张卡 tabIndex=0，方向键在卡片间移动焦点）。
 */
import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, SyntheticEvent } from 'react'
import type { PaletteItem } from '../types.ts'
import { t } from './i18n.ts'
import {
  ArrowUpRightIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  MoreIcon,
  PencilIcon,
  PinIcon,
  SparklesIcon,
  TrashIcon,
} from './icons.tsx'
import css from './palette.module.css'

interface PaletteCardProps {
  item: PaletteItem
  /** 键盘导航焦点（roving tabindex：仅焦点卡 tabIndex=0）。 */
  focused?: boolean
  onExecute: (id: string) => void
  onPin?: (item: PaletteItem) => void
  onMove?: (item: PaletteItem, delta: -1 | 1) => void
  onEdit?: (item: PaletteItem) => void
  onDelete?: (item: PaletteItem) => void
}

export function PaletteCard({ item, focused = false, onExecute, onPin, onMove, onEdit, onDelete }: PaletteCardProps) {
  const Icon = typeof item.icon === 'function' ? item.icon : SparklesIcon
  const editable = item.metadata?.stored === true && onEdit !== undefined && onDelete !== undefined
  const sortable = onPin !== undefined && onMove !== undefined
  const hasMenu = sortable || editable
  const [menuOpen, setMenuOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  // 菜单开着时点击菜单外任意处（含「⋯」触发器以外的卡片区）即关闭。
  // 捕获阶段先于目标点击；触发器自身在豁免集里，让它的 onClick 翻转。
  useEffect(() => {
    if (!menuOpen) return
    const handlePointerDown = (event: PointerEvent): void => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (menuRef.current?.contains(target) === true) return
      if (triggerRef.current?.contains(target) === true) return
      setMenuOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown, true)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
    }
  }, [menuOpen])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onExecute(item.id)
    }
  }

  const swallow = (event: SyntheticEvent): void => {
    event.stopPropagation()
  }

  /** 菜单项点击的公共尾巴：执行动作 + 收菜单。 */
  const runMenuItem = (action: () => void): void => {
    setMenuOpen(false)
    action()
  }

  return (
    <div
      className={css.card}
      data-card-id={item.id}
      data-accent={item.color ?? 'blue'}
      role="button"
      aria-label={item.title}
      tabIndex={focused ? 0 : -1}
      onClick={() => onExecute(item.id)}
      onKeyDown={handleKeyDown}
    >
      <div className={css.cardGlow} />

      <div className={css.cardHeader}>
        <div className={css.cardIcon}>
          {/* 无 props 渲染：任意 ComponentType<{ className? }> 图标都适配，尺寸由 CSS 统一。 */}
          <Icon />
        </div>

        <div className={css.cardBadges}>
          <div className={css.badgeRow}>
            {item.pinned === true && (
              <span className={css.pinBadge} title={t('pinned')}>
                <PinIcon size={11} />
              </span>
            )}
            {item.renderCustomBadge !== undefined
              ? item.renderCustomBadge()
              : item.badge !== undefined && <span className={css.badge}>{item.badge}</span>}
          </div>
          {item.shortcut !== undefined && <kbd className={css.kbd}>{item.shortcut}</kbd>}
        </div>
      </div>

      <div>
        <div className={css.cardTitleRow}>
          <h3 className={css.cardTitle}>{item.title}</h3>
          <ArrowUpRightIcon className={css.arrowIcon} size={14} />
        </div>
        <p className={css.cardDesc}>{item.description}</p>
      </div>

      <div className={css.cardFooter}>
        <span className={css.cardCategory}>{item.category ?? 'Plugin'}</span>
        <span className={css.cardFooterRight}>
          {hasMenu && (
            <span className={css.cardTools}>
              <button
                ref={triggerRef}
                type="button"
                className={css.toolBtn}
                title={t('cardMenuTitle')}
                aria-label={t('cardMenuTitle')}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={(event) => {
                  swallow(event)
                  setMenuOpen((open) => !open)
                }}
                onKeyDown={swallow}
              >
                <MoreIcon size={14} />
              </button>
            </span>
          )}
          <span className={css.cardAction}>{item.actionLabel ?? t('launch')} →</span>
        </span>
      </div>

      {menuOpen && (
        <div
          ref={menuRef}
          className={css.cardMenu}
          role="menu"
          aria-label={t('cardMenuTitle')}
          onClick={swallow}
          onKeyDown={swallow}
        >
          {sortable && (
            <>
              <button
                type="button"
                className={css.cardMenuItem}
                role="menuitem"
                onClick={() => runMenuItem(() => onPin?.(item))}
              >
                <PinIcon size={13} />
                <span>{item.pinned === true ? t('unpinEntry') : t('pinEntry')}</span>
              </button>
              <button
                type="button"
                className={css.cardMenuItem}
                role="menuitem"
                onClick={() => runMenuItem(() => onMove?.(item, -1))}
              >
                <ChevronUpIcon size={13} />
                <span>{t('moveUp')}</span>
              </button>
              <button
                type="button"
                className={css.cardMenuItem}
                role="menuitem"
                onClick={() => runMenuItem(() => onMove?.(item, 1))}
              >
                <ChevronDownIcon size={13} />
                <span>{t('moveDown')}</span>
              </button>
            </>
          )}
          {editable && (
            <>
              <button
                type="button"
                className={css.cardMenuItem}
                role="menuitem"
                onClick={() => runMenuItem(() => onEdit?.(item))}
              >
                <PencilIcon size={13} />
                <span>{t('editEntry')}</span>
              </button>
              <button
                type="button"
                className={`${css.cardMenuItem} ${css.cardMenuItemDanger}`}
                role="menuitem"
                onClick={() => runMenuItem(() => onDelete?.(item))}
              >
                <TrashIcon size={13} />
                <span>{t('deleteEntry')}</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
