/**
 * i18n：跟随 dsh 语言偏好（Host-backed `locale.preference`，实时切换）。
 *
 * 机制与 dsh-better-sidebar 同款：attach 宿主 client runtime 的 locale
 * 服务 → 把本插件词典注册进共享 locale 注册表（'paletteBoard' 命名空间）
 * → t() 按当前 active locale 取词（zh / en，缺失回退 en）。组件经
 * useLocale()（useSyncExternalStore）订阅语言变化触发重渲染。
 */
import { useSyncExternalStore } from 'react'

/** client runtime locale 服务的结构性镜像（@deepseek-ai/dsh-client-locale）。 */
export interface PaletteLocaleService {
  /** 当前不可变快照（'zh' | 'en'；未来可能扩展）。 */
  getSnapshot(): { active: string }
  /** 订阅语言变化 / 词典注册。 */
  subscribe(fn: () => void): () => void
  /** 注册一个 locale 词典；返回注销函数。 */
  register(ns: string, locale: string, dict: Record<string, string>): () => void
}

export const LOCALE_NS = 'paletteBoard'

export const enDict = {
  subtitle: 'Unified application drawer & plugin registry for DeepSeek Harness',
  registerPlugin: 'Register Plugin',
  close: 'Close',
  searchPlaceholder: 'Search plugins, agent tools, runtimes, notes, actions…',
  allApplications: 'All Applications',
  noPluginsYet: 'No plugins registered yet',
  noMatch: 'No plugins matched "{query}"',
  emptyHint:
    'Client plugins register entries here via ctx.paletteHub.register(…) — or create a custom card with the button below, zero code. The "?" button next to the title opens the integration guide.',
  registerCustomPlugin: 'Register Custom Plugin',
  entriesRegistered: '{count} entries registered',
  statusMeta: 'paletteHub · client-side cordis service',
  keyClose: 'Close',
  keyToggle: 'Toggle',
  keyExecute: 'Execute',
  keyNavigate: 'Navigate',
  pinned: 'Pinned',
  pinEntry: 'Pin to front',
  unpinEntry: 'Unpin',
  moveUp: 'Move up',
  moveDown: 'Move down',
  persistWarning: 'Catalog sync failed — recent changes were NOT saved to file',
  loadWarning: 'Catalog failed to load — file untouched; changes this session will NOT be saved',
  limitWarning: 'Catalog limit reached (200 cards / 256 KB) — recent changes NOT saved; delete some cards to resume',
  launch: 'Launch',
  guideButtonTitle: 'Integration guide — how other plugins register',
  themeToggleTitle: 'Switch appearance (fresh paper / dark glass)',
  boardTone: 'Panel color',
  toneNeutral: 'Neutral',
  toneMist: 'Mist blue',
  toneSage: 'Sage',
  toneSand: 'Sand yellow',
  paletteBoard: 'Palette Board',
  openPalette: 'Open Palette Board (⌘K)',
  modalTitle: 'Register Palette Entry',
  modalSubtitle: 'Expose a quick action onto the 2D Palette Board',
  editEntryTitle: 'Edit Palette Entry',
  saveChanges: 'Save Changes',
  editEntry: 'Edit entry',
  deleteEntry: 'Delete entry',
  deleteConfirm: 'Delete this palette entry?',
  fieldEntryId: 'Entry Unique ID',
  idPlaceholder: 'auto-generated if left blank',
  idHint: 'Not any existing field — just a name you make up, unique among entries. Leave blank to auto-generate from the title.',
  fieldTitle: 'Display Title',
  fieldCategory: 'Category',
  fieldDescription: 'Description',
  fieldTheme: 'Theme Glow',
  fieldBadge: 'Badge Tag',
  fieldShortcut: 'Shortcut Hint',
  fieldActionLabel: 'Action Label',
  cancel: 'Cancel',
  registerSubmit: 'Register onto Palette Board',
  categoryPlaceholder: 'e.g. Third-Party Plugins',
  badgePlaceholder: 'e.g. Live',
  shortcutPlaceholder: 'e.g. Alt+X',
  colorEmerald: 'Emerald Green',
  colorBlue: 'Electric Blue',
  colorPurple: 'Cosmic Purple',
  colorAmber: 'Warm Amber',
  colorRose: 'Neon Rose',
  colorCyan: 'Cyan Cyber',
  colorIndigo: 'Deep Indigo',
  colorViolet: 'Soft Violet',
  colorTeal: 'Lagoon Teal',
  colorOrange: 'Sunset Orange',
  fieldLink: 'Page URL (optional)',
  linkPlaceholder: 'e.g. /dsa or https://…',
  open: 'Open',
  demoAlert: 'executed. Fill "Page URL" to open a real page, or mount any real UI or service in code.',
  sieveToggleTitle: 'Sieve mode: hide dead cards (toggle)',
  sieveHidden: 'Sieve: hiding {count} dead card(s)',
  scanButtonTitle: 'Scan sidebar footer entries worth adopting',
  emptyScan: 'Scan sidebar entries',
  scanTitle: 'Scan Sidebar Entries',
  scanSubtitle: 'Entries registered in the sidebar footer action area — adopt one to create a card that triggers it on click',
  scanEmpty: 'No new adoptable sidebar footer entries',
  scanAdopt: 'Adopt',
  scanRescan: 'Rescan',
  scanDescription: 'Sidebar entry adopted via scan',
  scanCategory: 'Sidebar Entries',
  scanTriggerHint: 'Adopted card clicks trigger the sidebar "{label}" button',
  cardMenuTitle: 'More actions',
  sizeToggleTitle: 'Panel size: {size} (click to cycle compact / regular / large)',
  sizeCompact: 'Compact',
  sizeRegular: 'Regular',
  sizeLarge: 'Large',
} as const

export type LocaleKey = keyof typeof enDict

export const zhDict: Record<LocaleKey, string> = {
  subtitle: 'DeepSeek Harness 统一应用抽屉与插件注册中心',
  registerPlugin: '注册插件',
  close: '关闭',
  searchPlaceholder: '搜索插件、工具、运行时、笔记、动作…',
  allApplications: '全部应用',
  noPluginsYet: '还没有插件入驻',
  noMatch: '没有匹配“{query}”的插件',
  emptyHint:
    '其他插件通过 ctx.paletteHub.register(…) 在此入驻——也可以用下方按钮零代码创建自定义卡片。点击标题旁的“?”可查看接入指南。',
  registerCustomPlugin: '注册自定义插件',
  entriesRegistered: '已注册 {count} 个入口',
  statusMeta: 'paletteHub · 浏览器侧 cordis 服务',
  keyClose: '关闭',
  keyToggle: '切换',
  keyExecute: '执行',
  keyNavigate: '导航',
  pinned: '已置顶',
  pinEntry: '置顶到最前',
  unpinEntry: '取消置顶',
  moveUp: '上移',
  moveDown: '下移',
  persistWarning: '目录同步失败——本次改动未写回文件',
  loadWarning: '目录读取失败——文件未动，本次改动不会保存',
  limitWarning: '目录已达上限（200 卡 / 256 KB）——最近改动未保存，删减卡片后自动恢复',
  launch: '启动',
  guideButtonTitle: '接入指南——其他插件如何注册',
  themeToggleTitle: '切换界面风格（清新纸感 / 暗色玻璃）',
  boardTone: '面板底色',
  toneNeutral: '中性灰',
  toneMist: '雾蓝',
  toneSage: '鼠尾草绿',
  toneSand: '暖沙黄',
  paletteBoard: '调色盘',
  openPalette: '打开调色盘（⌘K）',
  modalTitle: '注册调色盘入口',
  modalSubtitle: '把一个快捷动作挂上 2D 调色盘',
  editEntryTitle: '编辑调色盘入口',
  saveChanges: '保存修改',
  editEntry: '编辑此入口',
  deleteEntry: '删除此入口',
  deleteConfirm: '确定删除这个调色盘入口？',
  fieldEntryId: '入口唯一 ID',
  idPlaceholder: '留空自动生成',
  idHint: '这不是插件的什么既有字段——就是你自己随口起的名字，只要与其他入口不重名即可。留空将根据标题自动生成。',
  fieldTitle: '显示标题',
  fieldCategory: '分类',
  fieldDescription: '描述',
  fieldTheme: '主题光晕',
  fieldBadge: '角标',
  fieldShortcut: '快捷键提示',
  fieldActionLabel: '动作文案',
  cancel: '取消',
  registerSubmit: '注册到调色盘',
  categoryPlaceholder: '例如：第三方插件',
  badgePlaceholder: '例如：Live',
  shortcutPlaceholder: '例如：Alt+X',
  colorEmerald: '祖母绿',
  colorBlue: '电光蓝',
  colorPurple: '宇宙紫',
  colorAmber: '暖琥珀',
  colorRose: '霓虹玫红',
  colorCyan: '赛博青',
  colorIndigo: '深靛蓝',
  colorViolet: '暮紫',
  colorTeal: '湖水青',
  colorOrange: '落日橙',
  fieldLink: '页面链接（可选）',
  linkPlaceholder: '例如：/dsa 或 https://…',
  open: '打开',
  demoAlert: '已执行。填写"页面链接"可打开真实页面，或在代码中挂载真实 UI / 服务。',
  sieveToggleTitle: '筛模式：隐藏失效卡（点击切换）',
  sieveHidden: '筛模式：已隐藏 {count} 张失效卡',
  scanButtonTitle: '扫描可收编的侧栏 footer 入口',
  emptyScan: '扫描侧栏入口',
  scanTitle: '扫描侧栏入口',
  scanSubtitle: '侧栏 footer 动作区注册的入口——点「收编」生成一张点击即触发它的卡片',
  scanEmpty: '侧栏 footer 动作区没有新的可收编入口',
  scanAdopt: '收编',
  scanRescan: '重新扫描',
  scanDescription: '经扫描收编的侧栏入口',
  scanCategory: '侧栏入口',
  scanTriggerHint: '收编卡点击时转触发侧栏「{label}」按钮',
  cardMenuTitle: '更多操作',
  sizeToggleTitle: '面板尺寸：{size}（点击切换 紧凑 / 标准 / 宽大）',
  sizeCompact: '紧凑',
  sizeRegular: '标准',
  sizeLarge: '宽大',
}

let localeService: PaletteLocaleService | undefined

/** attach 宿主 locale 服务（client apply 内调用；dispose 时传 undefined 摘除）。 */
export function attachLocale(service: PaletteLocaleService | undefined): void {
  localeService = service
}

/** detach（fiber 卸载时调用，避免悬挂引用）。 */
export function detachLocale(): void {
  localeService = undefined
}

/** 当前 active locale（宿主未就绪时回退 'en'）。 */
export function getActiveLocale(): string {
  return localeService?.getSnapshot().active ?? 'en'
}

/** 订阅 locale 变化（透传宿主服务；未 attach 时为 no-op）。 */
export function subscribeLocale(listener: () => void): () => void {
  if (localeService === undefined) return () => {}
  return localeService.subscribe(listener)
}

/** 组件用：订阅当前语言，变化触发重渲染。 */
export function useLocale(): string {
  return useSyncExternalStore(subscribeLocale, getActiveLocale)
}

/** 取词：zh / en 按 active locale；带 {name} 占位符替换。 */
export function t(key: LocaleKey, params?: Record<string, string | number>): string {
  const dict: Record<LocaleKey, string> = getActiveLocale() === 'zh' ? zhDict : enDict
  let text: string = dict[key] ?? enDict[key]
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) {
      text = text.replaceAll(`{${name}}`, String(value))
    }
  }
  return text
}
