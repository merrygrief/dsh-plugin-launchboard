/**
 * PaletteHub store：调色盘状态的唯一真源（每激活一个实例，由 client
 * apply 创建——官方 createXXXStore() 工厂规则，禁止模块级单例）。
 * 纯状态容器：不触碰 window/document；全局快捷键在 shortcuts.ts，
 * React 挂载在 portal.tsx。方法间互调走词法引用 `store.*`（消费插件
 * 解构方法也不失效）。
 */
import type { PaletteHubService, PaletteHubState, PaletteItem } from '../types.ts'
import type { PaletteLayoutRecord } from './layout.ts'

const DEFAULT_ORDER = 50

export interface PaletteStoreOptions {
  /**
   * 布局覆盖查询（目录 layout 段的活引用）：注册插件卡片时若该 id
   * 有用户固化的 order / pinned 决定，则覆盖插件自带值——插件每次
   * 会话重新注册都能回到用户排定的位置。缺省不覆盖。
   */
  getLayoutOverride?: (id: string) => PaletteLayoutRecord | undefined
}

export function createPaletteHubStore(options: PaletteStoreOptions = {}): PaletteHubService {
  let state: PaletteHubState = {
    isOpen: false,
    searchQuery: '',
    selectedCategory: 'all',
    items: [],
  }
  const listeners = new Set<() => void>()

  const emit = (): void => {
    for (const listener of listeners) {
      try {
        listener()
      } catch (error) {
        console.error('[dsh-plugin-palette-board] listener error:', error)
      }
    }
  }

  /** pinned 优先，其次 order 升序，最后按标题字典序。 */
  const sortItems = (items: readonly PaletteItem[]): PaletteItem[] =>
    [...items].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1
      if (!a.pinned && b.pinned) return 1
      const orderA = a.order ?? DEFAULT_ORDER
      const orderB = b.order ?? DEFAULT_ORDER
      if (orderA !== orderB) return orderA - orderB
      return a.title.localeCompare(b.title)
    })

  const patch = (partial: Partial<PaletteHubState>): void => {
    state = { ...state, ...partial }
    emit()
  }

  const store: PaletteHubService = {
    register(item) {
      // 布局覆盖只作用于注册入参；显式传值（面板的置顶/调序）与覆盖值
      // 一致，覆盖恒等合并、无感知。
      const override = options.getLayoutOverride?.(item.id)
      const effective = override === undefined ? item : { ...item, ...override }
      const next = state.items.filter((existing) => existing.id !== effective.id)
      patch({ items: sortItems([...next, effective]) })
      return () => {
        store.unregister(effective.id)
      }
    },

    unregister(id) {
      const next = state.items.filter((item) => item.id !== id)
      if (next.length !== state.items.length) patch({ items: next })
    },

    getItem(id) {
      return state.items.find((item) => item.id === id)
    },

    getAllItems() {
      return state.items
    },

    open() {
      if (!state.isOpen) patch({ isOpen: true, searchQuery: '' })
    },

    close() {
      if (state.isOpen) patch({ isOpen: false, searchQuery: '' })
    },

    toggle() {
      if (state.isOpen) store.close()
      else store.open()
    },

    isOpen() {
      return state.isOpen
    },

    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },

    getSnapshot: () => state,

    setSearchQuery(query) {
      patch({ searchQuery: query })
    },

    setSelectedCategory(category) {
      patch({ selectedCategory: category })
    },

    execute(id) {
      const item = state.items.find((candidate) => candidate.id === id)
      if (item === undefined) return
      // 先收起面板再执行：onClick 打开新界面的路径不会被面板盖住。
      patch({ isOpen: false, searchQuery: '' })
      try {
        // 同步异常走 catch；异步 reject 单独兜住，绝不变成 unhandledrejection。
        void Promise.resolve(item.onClick(item.metadata)).catch((error: unknown) => {
          console.error(`[dsh-plugin-palette-board] async error executing "${id}":`, error)
        })
      } catch (error) {
        console.error(`[dsh-plugin-palette-board] error executing "${id}":`, error)
      }
    },

    dispose() {
      listeners.clear()
    },
  }

  return store
}
