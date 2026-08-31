/**
 * 全局快捷键：⌘K / Ctrl+K 与 Alt+Space 唤出/收起调色盘，Esc 关闭。
 * 独立于 store（store 保持纯状态容器）；disposer 随 client fiber 卸载，
 * HMR / 插件禁用时自动摘除监听。
 */
import type { PaletteHubService } from '../types.ts'

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

export function registerShortcuts(store: PaletteHubService): () => void {
  const handleKeyDown = (event: KeyboardEvent): void => {
    // IME 组合期间的按键属于输入法，绝不拦截（中文搜索是高频路径）。
    if (event.isComposing) return

    const isToggleChord =
      ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')
      || (event.altKey && event.code === 'Space')
    if (isToggleChord) {
      // 唤出 chord 全局拦截；按住重复（e.repeat）只在已打开时忽略，避免抖动。
      if (event.repeat && store.isOpen()) return
      event.preventDefault()
      store.toggle()
      return
    }

    if (event.key === 'Escape' && store.isOpen()) {
      // 焦点在可编辑元素里时，Esc 的第一语义是取消 IME/清空输入，不抢。
      if (event.repeat || isEditableTarget(event.target)) return
      event.preventDefault()
      store.close()
    }
  }

  window.addEventListener('keydown', handleKeyDown)
  return () => {
    window.removeEventListener('keydown', handleKeyDown)
  }
}
