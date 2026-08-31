/**
 * 扫描（client 半）：用户手动触发的入口发现——数据源是 slots 注册表
 * （ctx.slots.entriesOfSlot('sidebar.footer.action')），不是页面 DOM。
 * v1.8 的全页 button / a 枚举把会话列表、正文控件全都扫了进来：那些
 * 不是 palette 卡片的目标宇宙——footerTrigger 卡能点击的只有侧栏
 * footer 动作区。扫描口径与触发口径因此同源：侧栏 footer slot 的现役
 * 注册（解析 label thunk、剔除 palette 自身与无标签项、去掉已被
 * footerTrigger 卡覆盖的标签），剩下的就是「可收编」候选。收编
 * （ScanModal → 预填注册弹窗）生成一张点击转触发该入口的卡片。这是
 * 目录无播种的补偿机制：palette 不预知任何插件，只如实
 * 报告 footer 动作区此刻注册了什么。
 */

import type { PaletteSlotsService } from './context.ts'

/** shell 声明、本插件与被扫描目标共同栖身的 list slot。 */
export const FOOTER_SLOT_KEY = 'sidebar.footer.action'

/** palette 自己在 footer slot 的注册 id（扫描时剔除自身）。 */
export const FOOTER_ENTRY_ID = 'palette-board'

export interface ScanCandidate {
  /** 注册声明的显示文字（thunk 已在扫描时刻解析，跟随当时 locale）。 */
  label: string
  /** 注册 id（注册方自拟；列表行展示、去重用）。 */
  id?: string
}

const MAX_CANDIDATES = 30
const MAX_LABEL_LENGTH = 40

function normalize(label: string): string {
  return label.trim().toLowerCase()
}

/** label 是 string 或 locale thunk（resolveSlotLabel 语义的结构性等价）。 */
function resolveLabel(label: unknown): string {
  const value = typeof label === 'function' ? label() : label
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * footer slot 现役注册 → 扫描候选：剔除 palette 自身、无标签或超长标签
 * 的注册（footerTrigger 靠标签匹配，无名者无法收编），先按 id 后按
 * 标签去重，限量。
 */
export function footerSlotCandidates(
  entries: readonly { options?: { id?: string; label?: unknown } }[],
): ScanCandidate[] {
  const seenIds = new Set<string>()
  const seenLabels = new Set<string>()
  const out: ScanCandidate[] = []
  for (const entry of entries) {
    const id = entry.options?.id
    if (id !== undefined) {
      if (id === FOOTER_ENTRY_ID) continue
      if (seenIds.has(id)) continue
    }
    const label = resolveLabel(entry.options?.label)
    if (label === '' || label.length > MAX_LABEL_LENGTH) continue
    const key = normalize(label)
    if (seenLabels.has(key)) continue
    if (id !== undefined) seenIds.add(id)
    seenLabels.add(key)
    out.push({ label, ...(id !== undefined ? { id } : {}) })
    if (out.length >= MAX_CANDIDATES) break
  }
  return out
}

/**
 * 造一个「扫描时刻快照」发现器（index.tsx 里闭包住 ctx.slots 下发给
 * 面板）。宿主 slots 服务没有枚举面（老版本 dsh）或枚举抛错时返回空
 * 列表——扫描子窗口如实显示「没有新的可收编入口」。
 */
export function createFooterEntryDiscoverer(
  slots: PaletteSlotsService,
): () => readonly ScanCandidate[] {
  return () => {
    if (typeof slots.entriesOfSlot !== 'function') return []
    try {
      return footerSlotCandidates(slots.entriesOfSlot(FOOTER_SLOT_KEY))
    } catch {
      return []
    }
  }
}

/** 现有卡片的 footerTrigger 已覆盖的标签集（小写；候选据此排除）。 */
export function coveredTriggerLabels(items: readonly { metadata?: Record<string, unknown> }[]): Set<string> {
  const covered = new Set<string>()
  for (const item of items) {
    const triggers = item.metadata?.footerTrigger
    if (!Array.isArray(triggers)) continue
    for (const label of triggers) {
      if (typeof label === 'string' && label.trim() !== '') covered.add(normalize(label))
    }
  }
  return covered
}

/** 未被覆盖的候选（扫描子窗口展示的列表）。 */
export function uncoveredList(
  candidates: readonly ScanCandidate[],
  covered: ReadonlySet<string>,
): ScanCandidate[] {
  return candidates.filter((candidate) => !covered.has(normalize(candidate.label)))
}
