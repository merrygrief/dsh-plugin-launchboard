/**
 * 卡片目录（client 半）：调色盘的持久数据都住在宿主固化的 JSON 文件
 * （~/.dsh/storages/palette-board.json，经 /palette-board/api/entries
 * GET / PUT 访问，{ entries, layout } 双段）。启动时拉取并注册 entries；
 * layout 灌入布局容器（store 注册插件卡片时套用）。此后任何新增 /
 * 编辑 / 删除 / 置顶 / 调序都会把最新两段 PUT 回文件——全部实时固化，
 * 刷新 / 重启后原样恢复。同步失败经 sync reporter 上报状态条，按类别分列：
 * PUT 回写失败（put）/ 启动读取失败（load，本次改动不保存、文件未动）/
 * 超上限被宿主 413 拒收（limit，200 卡 / 256KB，删减后自动恢复）。
 *
 * 记录形状与文件一致（见 entries-store.ts）；link 型点击开页面，
 * footerTrigger 型点击转触发目标插件侧栏按钮，两者皆无则为演示动作。
 * 筛模式的失效探测（findDeadCardIds）也复用这里的按钮匹配原语。
 */
import type { PaletteAccentColor, PaletteHubService, PaletteItem } from '../types.ts'
import type { PaletteLayoutOverrides, PaletteLayoutRecord } from './layout.ts'
import { t } from './i18n.ts'
import { SparklesIcon } from './icons.tsx'

/** 与宿主 entries-store.ts 的 CatalogRecord 同形。 */
interface CatalogRecord {
  id: string
  title: string
  description: string
  category?: string
  color?: PaletteAccentColor
  badge?: string
  shortcut?: string
  actionLabel?: string
  link?: string
  footerTrigger?: string[]
  order?: number
  pinned?: boolean
}

const API_PATH = '/palette-board/api/entries'

/** 目录同步失败类别（状态条分列提示）。 */
export type CatalogSyncFailure = 'put' | 'load' | 'limit'

/** 目录同步状态（每激活一个实例，由 client apply 创建并下发）。 */
export interface CatalogSyncState {
  /**
   * false = 同步正常；否则为最近一次失败类别：put = 回写失败；
   * load = 启动读取失败（本次改动不会保存，文件未动）；
   * limit = 超上限被宿主 413 拒收（200 卡 / 256KB，删减后自动恢复）。
   */
  failed: false | CatalogSyncFailure
}

/**
 * 目录同步状态的最小可订阅容器：loadCatalog 写，PaletteBoard 经
 * useSyncExternalStore 读。与 PaletteHubStore 同一工厂纪律，禁止模块级单例。
 */
export function createCatalogSync(): {
  state: CatalogSyncState
  setFailed: (failed: false | CatalogSyncFailure) => void
  subscribe: (listener: () => void) => () => void
} {
  let state: CatalogSyncState = { failed: false }
  const listeners = new Set<() => void>()
  return {
    get state() {
      return state
    },
    setFailed(failed) {
      if (state.failed === failed) return
      state = { failed }
      for (const listener of listeners) listener()
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

function isStored(item: PaletteItem): boolean {
  return item.metadata?.stored === true
}

/**
 * 侧栏 footer 动作区根：palette 自己的 footer 入口所在容器（FooterEntry
 * 带 data-dsh-palette-footer 锚）。shell 的 CSS Modules 类名是哈希值，
 * 不能当选择器；渲染器可能给每项再包一层元素，故从锚点向上找到真正
 * 容纳多个同级动作的容器（palette 是唯一动作时退回其直接父级——本来
 * 也没有别的动作可找）。
 */
function footerActionsRoot(): ParentNode | null {
  const anchor = document.querySelector('[data-dsh-palette-footer]')
  if (!(anchor instanceof HTMLElement)) return null
  let node: HTMLElement | null = anchor.parentElement
  for (let hops = 0; hops < 4 && node !== null && node !== document.body; hops += 1) {
    if (node.childElementCount > 1) return node
    node = node.parentElement
  }
  return anchor.parentElement
}

/**
 * 按文本 / aria-label 精确匹配（不区分大小写）找一个可点击元素。先在
 * 侧栏 footer 动作区内找（footerTrigger 卡的目标宇宙，与扫描口径同
 * 源）；锚不在 DOM 的瞬间（布局重组）才回退全页——避免同名按钮
 * （会话、正文控件）被误触发。
 */
export function findFooterButton(labels: readonly string[] | undefined): HTMLElement | null {
  if (labels === undefined || labels.length === 0) return null
  const wanted = labels.map((label) => label.toLowerCase())
  const roots: ParentNode[] = []
  const footer = footerActionsRoot()
  if (footer !== null) roots.push(footer)
  roots.push(document)
  for (const root of roots) {
    for (const el of root.querySelectorAll<HTMLButtonElement | HTMLAnchorElement>('button, a')) {
      const text = (el.textContent ?? '').trim().toLowerCase()
      const aria = (el.getAttribute('aria-label') ?? '').trim().toLowerCase()
      if ((text !== '' && wanted.includes(text)) || (aria !== '' && wanted.includes(aria))) {
        return el
      }
    }
  }
  return null
}

export function triggerFooterButton(labels: readonly string[] | undefined): void {
  const target = findFooterButton(labels)
  if (target !== null) {
    target.click()
    return
  }
  console.warn('[dsh-plugin-palette-board] sidebar footer button not found for', labels)
}

/**
 * 筛模式的失效探测：footerTrigger 卡查触发按钮是否还在 DOM；同源
 * link 卡发 HEAD 探测（仅 404/410 判死，探测异常一律视为存活——
 * 筛模式宁可漏藏不可误藏）。外链（CORS 不可判）与演示卡视为存活。
 */
export async function findDeadCardIds(
  items: readonly PaletteItem[],
  signal?: AbortSignal,
): Promise<ReadonlySet<string>> {
  const dead = new Set<string>()
  await Promise.all(
    items.map(async (item) => {
      const triggers = item.metadata?.footerTrigger
      if (Array.isArray(triggers) && triggers.length > 0) {
        if (findFooterButton(triggers as string[]) === null) dead.add(item.id)
        return
      }
      const link = item.metadata?.link
      if (typeof link === 'string' && link.startsWith('/') && !link.startsWith('//')) {
        try {
          const response = await fetch(link, { method: 'HEAD', cache: 'no-store', signal })
          if (response.status === 404 || response.status === 410) dead.add(item.id)
        } catch {
          // 探测失败（网络 / abort / HEAD 不被支持）：不判死。
        }
      }
    }),
  )
  return dead
}

function itemOfRecord(record: CatalogRecord): PaletteItem {
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    category: record.category,
    color: record.color,
    badge: record.badge,
    shortcut: record.shortcut,
    actionLabel: record.actionLabel,
    ...(typeof record.order === 'number' ? { order: record.order } : {}),
    ...(record.pinned === true ? { pinned: true } : {}),
    icon: SparklesIcon,
    metadata: {
      stored: true,
      ...(record.link !== undefined ? { link: record.link } : {}),
      ...(record.footerTrigger !== undefined ? { footerTrigger: record.footerTrigger } : {}),
    },
    onClick:
      record.link !== undefined
        ? () => {
            window.open(record.link, '_blank', 'noopener')
          }
        : record.footerTrigger !== undefined
          ? () => {
              triggerFooterButton(record.footerTrigger)
            }
          : () => {
              window.alert(`🎉 ${record.title} — ${t('demoAlert')}`)
            },
  }
}

function recordOfItem(item: PaletteItem): CatalogRecord {
  const link = item.metadata?.link
  const footerTrigger = item.metadata?.footerTrigger
  return {
    id: item.id,
    title: item.title,
    description: item.description,
    ...(item.category !== undefined ? { category: item.category } : {}),
    ...(item.color !== undefined ? { color: item.color } : {}),
    ...(item.badge !== undefined ? { badge: item.badge } : {}),
    ...(item.shortcut !== undefined ? { shortcut: item.shortcut } : {}),
    ...(item.actionLabel !== undefined ? { actionLabel: item.actionLabel } : {}),
    ...(typeof link === 'string' ? { link } : {}),
    ...(Array.isArray(footerTrigger) ? { footerTrigger: footerTrigger as string[] } : {}),
    ...(typeof item.order === 'number' ? { order: item.order } : {}),
    ...(item.pinned === true ? { pinned: true } : {}),
  }
}

/**
 * 拉取目录文件并注册全部卡片；layout 灌入布局容器后把覆盖套用到已
 * 注册的卡片（目录加载完成前抢先注册的插件卡片）。此后跟踪 store
 * 变更把两段实时 PUT 回文件（失败经 sync reporter 上报状态条）。返回
 * disposer（fiber 卸载：退订 + 撤销本批注册）。
 */
export function loadCatalog(
  store: PaletteHubService,
  sync?: ReturnType<typeof createCatalogSync>,
  layout?: PaletteLayoutOverrides,
): () => void {
  let disposed = false
  let cache: CatalogRecord[] = []
  let lastSerialized = JSON.stringify({ entries: [] as CatalogRecord[], layout: {} as Record<string, PaletteLayoutRecord> })
  let unsubscribe: (() => void) | undefined

  const syncNow = async (): Promise<void> => {
    const list = store.getSnapshot().items.filter(isStored).map(recordOfItem)
    const layoutMap = layout?.toMap() ?? {}
    const serialized = JSON.stringify({ entries: list, layout: layoutMap })
    if (serialized === lastSerialized) return
    lastSerialized = serialized
    cache = list
    try {
      const response = await fetch(API_PATH, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: serialized,
      })
      if (response.status === 413) {
        // 上限被拒（宿主存储层是上限唯一权威）：状态条弹上限警告。
        sync?.setFailed('limit')
        return
      }
      if (!response.ok) throw new Error(`HTTP ${String(response.status)}`)
      sync?.setFailed(false)
    } catch (error) {
      console.error('[dsh-plugin-palette-board] failed to persist entries:', error)
      sync?.setFailed('put')
    }
  }

  void (async () => {
    let entries: CatalogRecord[] = []
    let layoutRecords: Record<string, PaletteLayoutRecord> = {}
    try {
      const response = await fetch(API_PATH, { cache: 'no-store' })
      if (!response.ok) throw new Error(`HTTP ${String(response.status)}`)
      const payload = (await response.json()) as {
        value?: { entries?: CatalogRecord[]; layout?: Record<string, PaletteLayoutRecord> }
      }
      entries = Array.isArray(payload.value?.entries) ? payload.value.entries : []
      layoutRecords = payload.value?.layout ?? {}
    } catch (error) {
      // 读取失败：刻意不订阅 store（绝不回写一个没读到过的文件，防止
      // 用空目录覆盖磁盘内容），但必须让用户看见——本次改动不会保存。
      console.error('[dsh-plugin-palette-board] failed to load catalog entries:', error)
      sync?.setFailed('load')
      return
    }
    if (disposed) return

    cache = entries
    layout?.replaceAll(layoutRecords)
    // 目录到位前抢先注册的卡片：重注册一次让布局覆盖生效（按 id 覆盖）。
    for (const item of store.getSnapshot().items) {
      store.register(item)
    }
    for (const record of cache) {
      store.register(itemOfRecord(record))
    }
    lastSerialized = JSON.stringify({ entries: cache, layout: layout?.toMap() ?? {} })
    unsubscribe = store.subscribe(() => {
      void syncNow()
    })
  })()

  return () => {
    disposed = true
    unsubscribe?.()
    for (const record of cache) {
      store.unregister(record.id)
    }
  }
}
