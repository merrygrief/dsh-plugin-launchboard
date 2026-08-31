/**
 * 尺寸 store：调色盘面板 / 卡片网格的三档密度（'compact' 紧凑 /
 * 'regular' 标准 = 默认 / 'large' 宽大）。持久化在 localStorage；
 * useSize() 驱动 React 侧切换，尺寸值经 data-size 属性下发到调色盘根
 * 节点，palette.module.css 用 CSS 变量消费（卡片最小宽、面板最大宽、
 * 网格区最大高）——切档零 JS 重渲染成本，与 theme.ts 同一纪律。
 */
import { useSyncExternalStore } from 'react'

export type PaletteSize = 'compact' | 'regular' | 'large'

const STORAGE_KEY = 'paletteSize'
const SIZES: readonly PaletteSize[] = ['compact', 'regular', 'large']

function readStoredSize(): PaletteSize {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved !== null && (SIZES as readonly string[]).includes(saved)) {
      return saved as PaletteSize
    }
  } catch {
    // localStorage 不可用（隐私模式等）：用默认档。
  }
  return 'regular'
}

let current: PaletteSize = readStoredSize()
const listeners = new Set<() => void>()

export function getSize(): PaletteSize {
  return current
}

export function setSize(size: PaletteSize): void {
  if (size === current) return
  current = size
  try {
    localStorage.setItem(STORAGE_KEY, size)
  } catch {
    // 持久化失败不影响本次会话内的切换。
  }
  for (const listener of listeners) {
    try {
      listener()
    } catch (error) {
      console.error('[dsh-plugin-palette-board] size listener error:', error)
    }
  }
}

/** 在三档之间循环切换。 */
export function cycleSize(): void {
  const index = SIZES.indexOf(current)
  setSize(SIZES[(index + 1) % SIZES.length] as PaletteSize)
}

export function subscribeSize(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** 组件用：订阅当前尺寸档，变化触发重渲染。 */
export function useSize(): PaletteSize {
  return useSyncExternalStore(subscribeSize, getSize)
}
