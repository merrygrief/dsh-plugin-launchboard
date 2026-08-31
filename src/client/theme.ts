/**
 * 主题 store：调色盘界面外观（'fresh' 清新纸感风 = 默认 / 'glass' 暗色
 * 玻璃拟态风）。持久化在 localStorage；useTheme() 驱动 React 侧切换，
 * 主题值经 data-theme 属性下发到调色盘根节点，palette.module.css 用
 * CSS 变量消费——切主题零 JS 重渲染成本（只有根属性一个属性变化）。
 */
import { useSyncExternalStore } from 'react'

export type PaletteTheme = 'fresh' | 'glass'

const STORAGE_KEY = 'paletteTheme'
const THEMES: readonly PaletteTheme[] = ['fresh', 'glass']

function readStoredTheme(): PaletteTheme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved !== null && (THEMES as readonly string[]).includes(saved)) {
      return saved as PaletteTheme
    }
  } catch {
    // localStorage 不可用（隐私模式等）：用默认主题。
  }
  return 'fresh'
}

let current: PaletteTheme = readStoredTheme()
const listeners = new Set<() => void>()

export function getTheme(): PaletteTheme {
  return current
}

export function setTheme(theme: PaletteTheme): void {
  if (theme === current) return
  current = theme
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // 持久化失败不影响本次会话内的切换。
  }
  for (const listener of listeners) {
    try {
      listener()
    } catch (error) {
      console.error('[dsh-plugin-palette-board] theme listener error:', error)
    }
  }
}

/** 在两个主题之间循环切换。 */
export function cycleTheme(): void {
  const index = THEMES.indexOf(current)
  setTheme(THEMES[(index + 1) % THEMES.length] as PaletteTheme)
}

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** 组件用：订阅当前主题，变化触发重渲染。 */
export function useTheme(): PaletteTheme {
  return useSyncExternalStore(subscribeTheme, getTheme)
}
