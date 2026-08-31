/**
 * 浮动球（meta-entry）：右下角常驻的调色盘唤出球，弥补侧栏 footer 入口
 * 被侧栏状态绑架的问题（rail 收起 / 设置页 / 移动端抽屉时不可见）。
 *
 * 行为：
 * - 点击打开调色盘；拖拽换位，位置记忆在 localStorage（视口 resize 时
 *   重新钳制在可视区内）；
 * - 调色盘打开时隐藏（避免与面板叠影）；
 * - 跟随双主题（fresh 纸感球 / glass 玻璃球）；
 * - z-index 40：低于调色盘面板（80）与 shell 浮层栈（100/1000+），
 *   永远不挡对话框。
 * 拖拽与点击的判定：按下后位移 < 5px 视为点击，否则为拖拽。
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { PaletteHubService } from '../types.ts'
import { LayoutGridIcon } from './icons.tsx'
import { t } from './i18n.ts'
import { useTheme } from './theme.ts'
import css from './palette.module.css'

interface OrbPos {
  right: number
  bottom: number
}

const POS_KEY = 'paletteOrbPos'
const DEFAULT_POS: OrbPos = { right: 22, bottom: 26 }
const EDGE = 8
const DRAG_THRESHOLD = 5

function clampPos(pos: OrbPos): OrbPos {
  const maxRight = Math.max(EDGE, window.innerWidth - 60)
  const maxBottom = Math.max(EDGE, window.innerHeight - 60)
  return {
    right: Math.min(maxRight, Math.max(EDGE, pos.right)),
    bottom: Math.min(maxBottom, Math.max(EDGE, pos.bottom)),
  }
}

function readPos(): OrbPos {
  try {
    const raw = localStorage.getItem(POS_KEY)
    if (raw !== null) {
      const parsed = JSON.parse(raw) as Partial<OrbPos>
      if (typeof parsed.right === 'number' && typeof parsed.bottom === 'number') {
        return clampPos({ right: parsed.right, bottom: parsed.bottom })
      }
    }
  } catch {
    // 解析失败 / 存储不可用：回默认位。
  }
  return DEFAULT_POS
}

function savePos(pos: OrbPos): void {
  try {
    localStorage.setItem(POS_KEY, JSON.stringify(pos))
  } catch {
    // 持久化失败不影响本次会话。
  }
}

interface DragState {
  pointerId: number
  startX: number
  startY: number
  startRight: number
  startBottom: number
  moved: boolean
}

export function FloatingOrb({ store }: { store: PaletteHubService }) {
  const isOpen = useSyncExternalStore(
    (onStoreChange) => store.subscribe(onStoreChange),
    () => store.getSnapshot().isOpen,
  )
  const theme = useTheme()
  const [pos, setPos] = useState<OrbPos>(readPos)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<DragState | null>(null)

  // 视口变化时把球钳回可视区。
  useEffect(() => {
    const onResize = (): void => {
      setPos((prev) => clampPos(prev))
    }
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
    }
  }, [])

  if (isOpen) return null

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>): void => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startRight: pos.right,
      startBottom: pos.bottom,
      moved: false,
    }
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>): void => {
    const state = drag.current
    if (state === null || state.pointerId !== event.pointerId) return
    const dx = event.clientX - state.startX
    const dy = event.clientY - state.startY
    if (!state.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
    if (!state.moved) {
      state.moved = true
      setDragging(true)
    }
    setPos(clampPos({ right: state.startRight - dx, bottom: state.startBottom - dy }))
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLButtonElement>): void => {
    const state = drag.current
    if (state === null || state.pointerId !== event.pointerId) return
    drag.current = null
    if (state.moved) {
      setDragging(false)
      // pos 已随 move 更新到最新；用函数式读值避免闭包过期。
      setPos((latest) => {
        savePos(latest)
        return latest
      })
    }
  }

  const handleClick = (): void => {
    // 拖拽结束的 pointerup 也会派生 click：位移过阈值时不当作点击。
    const state = drag.current
    if (state !== null && state.moved) return
    store.open()
  }

  return (
    <button
      type="button"
      data-theme={theme}
      className={`${css.themed} ${css.orb} ${css[theme === 'glass' ? 'orbGlass' : 'orbFresh']} ${
        dragging ? css.orbDragging : ''
      }`}
      style={{ right: pos.right, bottom: pos.bottom }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClick={handleClick}
      title={t('openPalette')}
      aria-label={t('openPalette')}
    >
      <LayoutGridIcon size={20} />
    </button>
  )
}
