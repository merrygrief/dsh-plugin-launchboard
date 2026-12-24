/**
 * 2D 调色盘主面板：全屏玻璃覆盖层 + 品牌/搜索/分类头部 + 应用卡片网格
 * + 底部状态条 + 运行时注册弹窗 + 扫描子窗口。状态经
 * useSyncExternalStore 从 PaletteHubStore 订阅（portal 自挂载树，不属于
 * shell slot 组合体系，与 dsh-better-sidebar 的面板同一模式）。文案经
 * i18n 跟随 dsh 语言。标题右方的「?」按钮在新标签页打开接入指南
 * （host 半的 /palette-board/guide 路由）。
 *
 * 布局固化：插件卡片的置顶 / 调序经 layout 容器写入目录文件的 layout
 * 段（自定义卡片直接随 entries 段回写），刷新 / 重启不回。
 *
 * 筛模式：搜索框右侧的漏斗开关——开启时隐藏失效卡（footerTrigger 的
 * 目标按钮不在侧栏 footer 动作区、同源 link 探测 404/410），关闭时
 * 全部照常渲染、点击失败就地暴露；开关偏好持久在 localStorage。
 *
 * 扫描：候选来自 slots 注册表（sidebar.footer.action 现役注册，经
 * index.tsx 闭包下发的发现器），不是页面 DOM——会话列表、正文控件
 * 从一开始就不在口径里（见 scan.ts）。
 *
 * 尺寸档位：头部「田字格」按钮在三档（紧凑 / 标准 / 宽大）间循环，
 * data-size 属性下发 CSS 变量（卡片最小宽 / 面板最大宽 / 网格区
 * 最大高），偏好持久在 localStorage——与主题同一纪律。
 *
 * 键盘与焦点：面板是 role="dialog" + aria-modal 的模态层——Tab 焦点
 * 陷阱圈在面板内，关闭后焦点归还唤出前的元素；搜索框 ↓ 进入网格，
 * 方向键 / Home / End 在卡片间移动（roving tabindex，Enter 执行）。
 * 状态条：目录 PUT 同步失败时显示可视化警告。
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { KeyboardEvent } from 'react'
import type { PaletteHubService, PaletteHubState, PaletteItem } from '../types.ts'
import type { CatalogSyncState } from './catalog.ts'
import { findDeadCardIds } from './catalog.ts'
import type { PaletteLayoutOverrides } from './layout.ts'
import { CheckCircleIcon, ContrastIcon, FunnelIcon, LayoutGridIcon, PlusIcon, ScanSearchIcon, SearchIcon, SparklesIcon, WarningIcon, XIcon } from './icons.tsx'
import { t, useLocale } from './i18n.ts'
import { PaletteCard } from './PaletteCard.tsx'
import { RegisterModal } from './RegisterModal.tsx'
import type { RegisterPreset } from './RegisterModal.tsx'
import { ScanModal } from './ScanModal.tsx'
import { coveredTriggerLabels, uncoveredList } from './scan.ts'
import type { ScanCandidate } from './scan.ts'
import { cycleTheme, useTheme } from './theme.ts'
import { cycleSize, useSize } from './size.ts'
import css from './palette.module.css'

interface PaletteBoardProps {
  store: PaletteHubService
  /** 目录同步状态（PUT 失败警告）；host 侧不可达时省略。 */
  sync?: {
    state: CatalogSyncState
    subscribe: (listener: () => void) => () => void
  }
  /** 布局记录容器（插件卡片的置顶/调序写入 layout 段）；host 侧不可达时省略。 */
  layout?: PaletteLayoutOverrides
  /** 侧栏 footer 动作发现器（slots 注册表快照）；省略时扫描恒为空。 */
  discoverFooterEntries?: () => readonly ScanCandidate[]
}

interface PaletteCategory {
  id: string
  label: string
  count: number
}

function categoriesOf(snapshot: PaletteHubState): PaletteCategory[] {
  const counts = new Map<string, number>()
  for (const item of snapshot.items) {
    const category = item.category ?? 'General'
    counts.set(category, (counts.get(category) ?? 0) + 1)
  }
  const list = Array.from(counts.entries(), ([id, count]) => ({ id, label: id, count }))
  return [{ id: 'all', label: t('allApplications'), count: snapshot.items.length }, ...list]
}

function matches(snapshot: PaletteHubState): (item: PaletteItem) => boolean {
  const query = snapshot.searchQuery.trim().toLowerCase()
  const category = snapshot.selectedCategory
  return (item) => {
    if (category !== 'all' && (item.category ?? 'General') !== category) return false
    if (query === '') return true
    return (
      item.title.toLowerCase().includes(query)
      || item.description.toLowerCase().includes(query)
      || (item.category ?? '').toLowerCase().includes(query)
      || (item.badge ?? '').toLowerCase().includes(query)
    )
  }
}

/** 新标签页打开接入指南（host 半静态路由；同源带 cookie，无需鉴权处理）。 */
function openGuide(): void {
  window.open('/palette-board/guide', '_blank', 'noopener')
}

/** 状态条同步警告文案：load / limit / put 三类分列（false = 无警告）。 */
function syncWarningText(failed: CatalogSyncState['failed']): string | null {
  if (failed === 'load') return t('loadWarning')
  if (failed === 'limit') return t('limitWarning')
  if (failed === 'put') return t('persistWarning')
  return null
}

/** sync 缺席时的稳定快照（getSnapshot 必须返回缓存引用，禁止每次新建）。 */
const SYNC_OK: CatalogSyncState = { failed: false }
/** 筛模式关闭时的稳定空集（同一纪律）。 */
const NO_HIDDEN: ReadonlySet<string> = new Set<string>()

const SIEVE_STORAGE_KEY = 'paletteSieve'

function readSievePreference(): boolean {
  try {
    return localStorage.getItem(SIEVE_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function persistSievePreference(enabled: boolean): void {
  try {
    localStorage.setItem(SIEVE_STORAGE_KEY, enabled ? '1' : '0')
  } catch {
    // 持久化失败不影响本次会话内的切换。
  }
}

export function PaletteBoard({ store, sync, layout, discoverFooterEntries }: PaletteBoardProps) {
  const snapshot = useSyncExternalStore(
    (onStoreChange) => store.subscribe(onStoreChange),
    () => store.getSnapshot(),
  )
  const syncState = useSyncExternalStore(
    (listener) => sync?.subscribe(listener) ?? (() => {}),
    () => sync?.state ?? SYNC_OK,
  )
  const syncWarning = syncWarningText(syncState.failed)
  const locale = useLocale()
  const theme = useTheme()
  const [tone, setTone] = useState(() => {
    try {
      const saved = localStorage.getItem('paletteBoardTone')
      if (saved === 'mist' || saved === 'sage' || saved === 'sand') return saved
    } catch { /* Storage may be unavailable. */ }
    return 'neutral'
  })
  const size = useSize()
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<PaletteItem | null>(null)
  const [preset, setPreset] = useState<RegisterPreset | null>(null)
  const [modalSeq, setModalSeq] = useState(0)
  const [focusedId, setFocusedId] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [sieveOn, setSieveOn] = useState<boolean>(readSievePreference)
  const [hiddenIds, setHiddenIds] = useState<ReadonlySet<string>>(NO_HIDDEN)
  const [isScanOpen, setIsScanOpen] = useState(false)
  const [scanCandidates, setScanCandidates] = useState<readonly ScanCandidate[]>([])
  const searchInputRef = useRef<HTMLInputElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)
  const flashTimer = useRef<number | undefined>(undefined)

  const openRegister = (): void => {
    setEditingItem(null)
    setPreset(null)
    setModalSeq((seq) => seq + 1)
    setIsRegisterOpen(true)
  }

  const openEdit = (item: PaletteItem): void => {
    setEditingItem(item)
    setPreset(null)
    setModalSeq((seq) => seq + 1)
    setIsRegisterOpen(true)
  }

  const handleDelete = (item: PaletteItem): void => {
    if (window.confirm(t('deleteConfirm'))) {
      store.unregister(item.id)
      if (focusedId === item.id) setFocusedId(null)
    }
  }

  const handlePin = (item: PaletteItem): void => {
    const nextPinned = item.pinned !== true
    // 插件卡片的置顶决定写入布局记录（layout 段），下次注册自动套用；
    // 自定义卡片随 entries 段的 order/pinned 回写，无需布局记录。
    if (item.metadata?.stored !== true && layout !== undefined) {
      layout.set(item.id, {
        ...(typeof item.order === 'number' ? { order: item.order } : {}),
        pinned: nextPinned,
      })
    }
    store.register({ ...item, pinned: nextPinned ? true : undefined })
  }

  const handleMove = (item: PaletteItem, delta: -1 | 1): void => {
    const items = [...snapshot.items]
    const index = items.findIndex((candidate) => candidate.id === item.id)
    const target = index + delta
    if (index < 0 || target < 0 || target >= items.length) return
    // 并列的默认 order（全部 50）无从交换：先按当前显示顺序稠密编号，
    // 再交换两者的 order。置顶卡固定排前，跨置顶边界的移动会被排序
    // 拉回（pinned 与 order 是两个独立轴）。插件卡片的编号同步写入
    // 布局记录——一次调序即固化此刻全部卡片的相对位置。
    const applyOrder = (candidate: PaletteItem, order: number): void => {
      if (candidate.metadata?.stored !== true && layout !== undefined) {
        layout.set(candidate.id, { order, pinned: candidate.pinned === true })
      }
      store.register({ ...candidate, order })
    }
    items.forEach((candidate, position) => {
      if (candidate.order !== position) applyOrder(candidate, position)
    })
    const a = items[index]
    const b = items[target]
    if (a === undefined || b === undefined) return
    applyOrder(a, target)
    applyOrder(b, index)
  }

  const flashMessage = (message: string): void => {
    setFlash(message)
    window.clearTimeout(flashTimer.current)
    flashTimer.current = window.setTimeout(() => setFlash(null), 3500)
  }

  const toggleSieve = (): void => {
    const next = !sieveOn
    setSieveOn(next)
    persistSievePreference(next)
  }

  // 筛模式探测：开关打开且面板可见时跑一轮（探测异步完成前卡片照常
  // 显示，结果到位后失效卡淡出）；关闭/收起即复位。abort 防止旧探测
  // 的迟到结果覆盖新状态。
  useEffect(() => {
    if (!sieveOn || !snapshot.isOpen) {
      setHiddenIds(NO_HIDDEN)
      return
    }
    const controller = new AbortController()
    void findDeadCardIds(store.getSnapshot().items, controller.signal).then((ids) => {
      if (!controller.signal.aborted) setHiddenIds(ids)
    })
    return () => {
      controller.abort()
    }
  }, [sieveOn, snapshot.isOpen, store])

  // 打开时记录唤出前的焦点元素（关闭时归还）并聚焦搜索框。
  useEffect(() => {
    if (!snapshot.isOpen) return
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus()
    }, 50)
    return () => {
      window.clearTimeout(timer)
      restoreFocusRef.current?.focus()
    }
  }, [snapshot.isOpen])

  // 搜索词 / 分类切换后列表变了：焦点回搜索框，网格 roving 焦点复位。
  useEffect(() => {
    setFocusedId(null)
  }, [snapshot.searchQuery, snapshot.selectedCategory])

  useEffect(() => () => window.clearTimeout(flashTimer.current), [])

  const categories = useMemo(() => categoriesOf(snapshot), [snapshot, locale])
  const filteredItems = useMemo(() => {
    const base = snapshot.items.filter(matches(snapshot))
    if (!sieveOn) return base
    return base.filter((item) => !hiddenIds.has(item.id))
  }, [snapshot, sieveOn, hiddenIds])

  const runScan = (): void => {
    const candidates = discoverFooterEntries !== undefined ? discoverFooterEntries() : []
    const covered = coveredTriggerLabels(store.getSnapshot().items)
    setScanCandidates(uncoveredList(candidates, covered))
  }

  const openScan = (): void => {
    runScan()
    setIsScanOpen(true)
  }

  const adoptCandidate = (candidate: ScanCandidate): void => {
    setIsScanOpen(false)
    setEditingItem(null)
    setPreset({
      title: candidate.label,
      description: t('scanDescription'),
      category: t('scanCategory'),
      footerTrigger: [candidate.label],
    })
    setModalSeq((seq) => seq + 1)
    setIsRegisterOpen(true)
  }

  const focusCard = (id: string): void => {
    const grid = gridRef.current
    if (grid === null) return
    for (const child of Array.from(grid.children)) {
      const element = child as HTMLElement
      if (element.dataset.cardId === id) {
        element.focus()
        return
      }
    }
  }

  /** 当前列数：与首行卡片 top 对齐（±4px）的元素个数。 */
  const gridColumns = (): number => {
    const grid = gridRef.current
    if (grid === null || grid.children.length === 0) return 1
    const firstTop = (grid.children[0] as HTMLElement).getBoundingClientRect().top
    let count = 0
    for (const child of Array.from(grid.children)) {
      if (Math.abs((child as HTMLElement).getBoundingClientRect().top - firstTop) < 4) count += 1
      else break
    }
    return Math.max(1, count)
  }

  const handleGridKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End']
    if (!keys.includes(event.key)) return
    const ids = filteredItems.map((item) => item.id)
    if (ids.length === 0) return
    const currentIndex = focusedId !== null ? ids.indexOf(focusedId) : -1

    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      const nextId = event.key === 'Home' ? ids[0] : ids[ids.length - 1]
      if (nextId !== undefined) {
        setFocusedId(nextId)
        focusCard(nextId)
      }
      return
    }

    const columns = gridColumns()
    if (event.key === 'ArrowUp' && currentIndex >= 0 && currentIndex < columns) {
      // 首行再向上：焦点交还搜索框。
      event.preventDefault()
      setFocusedId(null)
      searchInputRef.current?.focus()
      return
    }
    const delta = event.key === 'ArrowUp' ? -columns
      : event.key === 'ArrowDown' ? columns
        : event.key === 'ArrowLeft' ? -1
          : 1
    const base = currentIndex < 0 ? 0 : currentIndex + delta
    const nextIndex = Math.min(ids.length - 1, Math.max(0, base))
    event.preventDefault()
    const nextId = ids[nextIndex]
    if (nextId !== undefined) {
      setFocusedId(nextId)
      focusCard(nextId)
    }
  }

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      if (!event.repeat) store.close()
      return
    }
    if (event.key !== 'ArrowDown') return
    const firstId = filteredItems[0]?.id
    if (firstId === undefined) return
    event.preventDefault()
    setFocusedId(firstId)
    focusCard(firstId)
  }

  /** Tab 焦点陷阱：弹窗打开时由弹窗自己的陷阱接管（其 stopPropagation）。 */
  const handleOverlayKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key !== 'Tab' || isRegisterOpen || isScanOpen) return
    const overlay = overlayRef.current
    if (overlay === null) return
    const focusables = overlay.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )
    if (focusables.length === 0) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (first === undefined || last === undefined) return
    const active = document.activeElement
    const inside = active instanceof HTMLElement && overlay.contains(active)
    if (event.shiftKey) {
      if (!inside || active === first) {
        event.preventDefault()
        last.focus()
      }
    } else if (!inside || active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  if (!snapshot.isOpen) return null

  return (
    <div
      ref={overlayRef}
      className={`${css.themed} ${css.overlay}`}
      data-theme={theme}
      data-tone={tone}
      data-size={size}
      onKeyDown={handleOverlayKeyDown}
      onClick={(event) => {
        if (event.target === event.currentTarget) store.close()
      }}
    >
      <div
        ref={boardRef}
        className={css.board}
        role="dialog"
        aria-modal="true"
        aria-label={t('paletteBoard')}
        onClick={(event) => event.stopPropagation()}
      >
        <header className={css.header}>
          <div className={css.titleRow}>
            <div className={css.brand}>
              <div className={css.brandIcon}>
                <SparklesIcon size={20} />
              </div>
              <div>
                <div className={css.titleLine}>
                  <h2 className={css.title}>2D Palette Board</h2>
                  <span className={css.versionBadge}>dsh plugin</span>
                  <button
                    type="button"
                    className={css.helpBtn}
                    onClick={openGuide}
                    title={t('guideButtonTitle')}
                    aria-label={t('guideButtonTitle')}
                  >
                    ?
                  </button>
                </div>
                <p className={css.subtitle}>{t('subtitle')}</p>
              </div>
            </div>

            <div className={css.actions}>
              <button
                type="button"
                className={css.themeBtn}
                onClick={openScan}
                title={t('scanButtonTitle')}
                aria-label={t('scanButtonTitle')}
              >
                <ScanSearchIcon size={15} />
              </button>
              <button
                type="button"
                className={css.themeBtn}
                onClick={cycleSize}
                title={t('sizeToggleTitle', { size: t(size === 'compact' ? 'sizeCompact' : size === 'large' ? 'sizeLarge' : 'sizeRegular') })}
                aria-label={t('sizeToggleTitle', { size: t(size === 'compact' ? 'sizeCompact' : size === 'large' ? 'sizeLarge' : 'sizeRegular') })}
              >
                <LayoutGridIcon size={15} />
              </button>
              <button
                type="button"
                className={css.themeBtn}
                onClick={cycleTheme}
                title={t('themeToggleTitle')}
                aria-label={t('themeToggleTitle')}
              >
                <ContrastIcon size={15} />
              </button>
              <select
                className={css.toneSelect}
                title={t('boardTone')}
                aria-label={t('boardTone')}
                value={tone}
                onChange={(event) => {
                  const value = event.currentTarget.value
                  setTone(value)
                  try { localStorage.setItem('paletteBoardTone', value) } catch { /* Session only. */ }
                }}
              >
                <option value="neutral">{t('toneNeutral')}</option>
                <option value="mist">{t('toneMist')}</option>
                <option value="sage">{t('toneSage')}</option>
                <option value="sand">{t('toneSand')}</option>
              </select>
              <button type="button" className={css.registerBtn} onClick={openRegister}>
                <PlusIcon size={12} />
                <span>{t('registerPlugin')}</span>
              </button>
              <button
                type="button"
                className={css.closeBtn}
                onClick={() => store.close()}
                title={`${t('close')} (Esc)`}
              >
                <XIcon size={16} />
              </button>
            </div>
          </div>

          <div className={css.searchRow}>
            <SearchIcon className={css.searchIcon} size={18} />
            <input
              ref={searchInputRef}
              type="text"
              className={css.searchInput}
              value={snapshot.searchQuery}
              onChange={(event) => store.setSearchQuery(event.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder={t('searchPlaceholder')}
              spellCheck={false}
              aria-label={t('searchPlaceholder')}
            />
            <div className={css.searchTools}>
              {snapshot.searchQuery !== '' && (
                <button type="button" className={css.searchClear} onClick={() => store.setSearchQuery('')}>
                  <XIcon size={14} />
                </button>
              )}
              <button
                type="button"
                className={sieveOn ? `${css.sieveBtn} ${css.sieveBtnOn}` : css.sieveBtn}
                onClick={toggleSieve}
                aria-pressed={sieveOn}
                title={t('sieveToggleTitle')}
                aria-label={t('sieveToggleTitle')}
              >
                <FunnelIcon size={15} />
              </button>
            </div>
          </div>

          <div className={css.categoryBar}>
            {categories.map((category) => {
              const active = snapshot.selectedCategory === category.id
              return (
                <button
                  key={category.id}
                  type="button"
                  className={active ? `${css.categoryPill} ${css.categoryPillActive}` : css.categoryPill}
                  onClick={() => store.setSelectedCategory(category.id)}
                >
                  <span>{category.label}</span>
                  <span className={css.categoryCount}>{category.count}</span>
                </button>
              )
            })}
          </div>
        </header>

        <div className={css.body}>
          {filteredItems.length === 0 ? (
            <div className={css.empty}>
              <div className={css.emptyIcon}>
                <SearchIcon size={24} />
              </div>
              <h4 className={css.emptyTitle}>
                {snapshot.searchQuery === '' ? t('noPluginsYet') : t('noMatch', { query: snapshot.searchQuery })}
              </h4>
              <p className={css.emptyText}>{t('emptyHint')}</p>
              <div className={css.emptyBtns}>
                <button type="button" className={css.emptyBtn} onClick={openRegister}>
                  {t('registerCustomPlugin')}
                </button>
                <button type="button" className={css.emptyGhostBtn} onClick={openScan}>
                  <ScanSearchIcon size={13} />
                  <span>{t('emptyScan')}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className={css.grid} ref={gridRef} onKeyDown={handleGridKeyDown}>
              {filteredItems.map((item) => (
                <PaletteCard
                  key={item.id}
                  item={item}
                  focused={focusedId === item.id}
                  onExecute={(id) => store.execute(id)}
                  onPin={handlePin}
                  onMove={handleMove}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>

        <footer className={css.statusBar}>
          <div className={css.statusLeft}>
            <span className={css.statusOk}>
              <CheckCircleIcon className={css.statusOkIcon} size={14} />
              <span>{t('entriesRegistered', { count: snapshot.items.length })}</span>
            </span>
            {syncWarning !== null ? (
              <span className={css.statusWarn} role="alert">
                <WarningIcon className={css.statusWarnIcon} size={13} />
                <span>{syncWarning}</span>
              </span>
            ) : (
              <span className={css.statusMeta}>{t('statusMeta')}</span>
            )}
            {sieveOn && hiddenIds.size > 0 && (
              <span className={css.statusFlash} role="status">
                {t('sieveHidden', { count: hiddenIds.size })}
              </span>
            )}
            {flash !== null && (
              <span className={css.statusFlash} role="status">
                {flash}
              </span>
            )}
          </div>
          <div className={css.statusRight}>
            <div className={css.keys}>
              <span className={css.keyGroup}>
                <kbd className={css.kbd}>↑↓</kbd>
                <span>{t('keyNavigate')}</span>
              </span>
              <span className={css.keyGroup}>
                <kbd className={css.kbd}>Esc</kbd>
                <span>{t('keyClose')}</span>
              </span>
              <span className={css.keyGroup}>
                <kbd className={css.kbd}>⌘K</kbd>
                <span>{t('keyToggle')}</span>
              </span>
              <span className={css.keyGroup}>
                <kbd className={css.kbd}>↵</kbd>
                <span>{t('keyExecute')}</span>
              </span>
            </div>
          </div>
        </footer>
      </div>

      <RegisterModal
        key={modalSeq}
        store={store}
        isOpen={isRegisterOpen}
        editing={editingItem}
        preset={preset}
        onClose={() => setIsRegisterOpen(false)}
      />

      <ScanModal
        isOpen={isScanOpen}
        candidates={scanCandidates}
        onClose={() => setIsScanOpen(false)}
        onAdopt={adoptCandidate}
        onRescan={runScan}
      />
    </div>
  )
}
