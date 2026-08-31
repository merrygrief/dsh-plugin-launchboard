/**
 * portal 挂载：调色盘是全屏悬浮层，与 dsh-better-sidebar 的面板同一
 * 策略——不进 shell 的 slot 布局，直接向 document.body 追加宿主 div
 * 并挂自己的 React root（slot 体系管不到覆盖层）。附带的
 * MutationObserver 守卫在页面壳重组 body 时把宿主重新接回。
 */
import { Component, Fragment, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import type { PaletteHubService } from '../types.ts'
import type { CatalogSyncState } from './catalog.ts'
import type { PaletteLayoutOverrides } from './layout.ts'
import type { ScanCandidate } from './scan.ts'
import { FloatingOrb } from './FloatingOrb.tsx'
import { PaletteBoard } from './PaletteBoard.tsx'
import css from './palette.module.css'

const HOST_ATTRIBUTE = 'data-dsh-palette-board'

/** 根级错误边界：调色盘自身的渲染故障显示为一条可见的错误条，绝不静默白屏。 */
class PortalBoundary extends Component<{ children: React.ReactNode }, { error: Error | null }> {
  override state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error): { error: Error } {
    return { error }
  }

  override componentDidCatch(error: Error): void {
    console.error('[dsh-plugin-palette-board] render error:', error)
  }

  override render() {
    if (this.state.error !== null) {
      return (
        <div className={css.boundaryError}>
          [dsh-plugin-palette-board] render error: {this.state.error.message}
        </div>
      )
    }
    return this.props.children
  }
}

export function mountPalettePortal(
  store: PaletteHubService,
  sync?: { state: CatalogSyncState; subscribe: (listener: () => void) => () => void },
  layout?: PaletteLayoutOverrides,
  discoverFooterEntries?: () => readonly ScanCandidate[],
): () => void {
  let host: HTMLDivElement | undefined
  let root: Root | undefined
  let observer: MutationObserver | undefined
  let disposed = false

  const unmount = (): void => {
    observer?.disconnect()
    observer = undefined
    root?.unmount()
    root = undefined
    host?.remove()
    host = undefined
  }

  const mount = (): void => {
    if (disposed || host !== undefined) return
    host = document.createElement('div')
    host.setAttribute(HOST_ATTRIBUTE, '')
    document.body.appendChild(host)
    root = createRoot(host)
    root.render(
      createElement(
        PortalBoundary,
        null,
        createElement(
          Fragment,
          null,
          createElement(FloatingOrb, { store }),
          createElement(PaletteBoard, {
            store,
            ...(sync !== undefined ? { sync } : {}),
            ...(layout !== undefined ? { layout } : {}),
            ...(discoverFooterEntries !== undefined ? { discoverFooterEntries } : {}),
          }),
        ),
      ),
    )
    // 页面壳（桌面包装层、SPA 导航）若把宿主从 body 摘除，重新接回。
    // 代价极低：只观察 childList。
    observer = new MutationObserver(() => {
      if (host !== undefined && !document.body.contains(host)) {
        document.body.appendChild(host)
      }
    })
    observer.observe(document.body, { childList: true })
  }

  mount()

  return () => {
    disposed = true
    unmount()
  }
}
