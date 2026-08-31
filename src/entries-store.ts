/**
 * 卡片目录的宿主侧固化存储：~/.dsh/storages/palette-board.json。
 *
 * 文件是 { entries, layout } 双段结构：entries 是用户手写的卡片记录；
 * layout 是插件卡片的布局记录（键 = 卡片 id，值 = 用户对该卡的
 * order / pinned 决定——插件卡片本体不落盘，其功能载荷只来自插件
 * 每次会话的注册）。目录不播种：文件不存在视为
 * 空目录（懒落盘，首次 PUT 才创建文件）；文件损坏时先把原文件备份为
 * .bak 再重置为空目录，绝不静默覆盖。写入走临时文件 + rename 原子替换。
 *
 * 兼容：v1.6–v1.7 的纯数组文件读取时自动迁移为双段结构（读取时仅
 * 转换，不改写磁盘；下一次 PUT 落盘为新格式）。
 *
 * 各函数接受可选的显式路径参数（默认 ~/.dsh/storages/palette-board.json），
 * 供单测注入临时目录。
 */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

/** JSON 里的一条卡片记录（client 半与文件共用同一形状）。 */
export interface CatalogRecord {
  id: string
  title: string
  description: string
  category?: string
  color?: string
  badge?: string
  shortcut?: string
  actionLabel?: string
  /** link 型：点击新标签页打开的页面路径。 */
  link?: string
  /** 触发型：目标插件侧栏 footer 按钮的匹配文本（其双语词典）。 */
  footerTrigger?: string[]
  /** 排序权重（小者在前；缺省 50）。 */
  order?: number
  /** 置顶到网格最前。 */
  pinned?: boolean
}

/**
 * 布局记录：插件卡片上用户的布局决定。字段缺省 = 沿用插件注册时的
 * 自带值；pinned: false 是显式值（覆盖插件声明的置顶）。
 */
export interface LayoutRecord {
  order?: number
  pinned?: boolean
}

/** 布局段的整体形状（键 = 插件卡片 id）。 */
export type LayoutMap = Record<string, LayoutRecord>

const MAX_FILE_BYTES = 256 * 1024
const MAX_ENTRIES = 200
const MAX_LAYOUT_KEYS = 200

/**
 * 目录上限错误（200 卡 / 200 布局键 / 256KB 文件）。上限的唯一权威在
 * 存储层；host 路由把它映射为 413，客户端据此弹「上限」警告。
 */
export class CatalogLimitError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CatalogLimitError'
  }
}

function defaultFilePath(): string {
  return join(homedir(), '.dsh', 'storages', 'palette-board.json')
}

/** 原子写：临时文件 + rename。 */
async function writeAtomically(path: string, data: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true })
  const tmp = `${path}.tmp-${process.pid}`
  await writeFile(tmp, data, 'utf8')
  await rename(tmp, path)
}

function serialize(entries: CatalogRecord[], layout: LayoutMap): string {
  return `${JSON.stringify({ entries, layout }, null, 2)}\n`
}

function isValidRecord(candidate: unknown): candidate is CatalogRecord {
  if (candidate === null || typeof candidate !== 'object') return false
  const record = candidate as Record<string, unknown>
  return typeof record.id === 'string' && record.id !== ''
    && typeof record.title === 'string'
    && typeof record.description === 'string'
}

function isValidLayoutRecord(candidate: unknown): candidate is LayoutRecord {
  if (candidate === null || typeof candidate !== 'object' || Array.isArray(candidate)) return false
  const record = candidate as Record<string, unknown>
  if ('order' in record && typeof record.order !== 'number') return false
  if ('pinned' in record && typeof record.pinned !== 'boolean') return false
  return true
}

/** 校验 client PUT 来的记录数组（宽松：未知字段原样保留，后续可扩展）。 */
export function sanitizeEntries(candidate: unknown): CatalogRecord[] {
  if (!Array.isArray(candidate)) throw new Error('entries must be an array')
  if (candidate.length > MAX_ENTRIES) throw new CatalogLimitError('too many entries')
  const records = candidate.filter(isValidRecord)
  if (records.length !== candidate.length) throw new Error('invalid entry (id/title/description strings required)')
  return records
}

/** 校验 client PUT 来的布局段（严格：形状不对即拒收整段）。 */
export function sanitizeLayout(candidate: unknown): LayoutMap {
  if (candidate === null || typeof candidate !== 'object' || Array.isArray(candidate)) {
    throw new Error('layout must be an object')
  }
  const keys = Object.keys(candidate)
  if (keys.length > MAX_LAYOUT_KEYS) throw new CatalogLimitError('too many layout records')
  const result: LayoutMap = {}
  for (const key of keys) {
    const value: unknown = (candidate as Record<string, unknown>)[key]
    if (!isValidLayoutRecord(value)) throw new Error(`invalid layout record for "${key}"`)
    result[key] = value
  }
  return result
}

/** 读取时的宽松解析：非法的布局记录逐键丢弃（文件里的手写错误不致命）。 */
function parseLayoutLeniently(candidate: unknown): LayoutMap {
  if (candidate === null || typeof candidate !== 'object' || Array.isArray(candidate)) return {}
  const result: LayoutMap = {}
  for (const [key, value] of Object.entries(candidate as Record<string, unknown>)) {
    if (isValidLayoutRecord(value)) result[key] = value
  }
  return result
}

const EMPTY_CATALOG = serialize([], {})

export interface EntriesFile {
  /** 当前卡片记录（损坏/缺文件时为空数组）。 */
  entries: CatalogRecord[]
  /** 当前布局记录（损坏/缺文件时为空对象）。 */
  layout: LayoutMap
  /** 本次读取是否因文件损坏先做了 .bak 备份。 */
  backedUp: boolean
}

/**
 * 读取目录文件。文件不存在 → 空目录（不落盘，首次 PUT 才创建）；
 * JSON 损坏或既非数组又非 {entries, layout} 对象 → 备份原文件为
 * `<path>.bak` 再重置为空目录文件。v1.6–v1.7 的纯数组文件在读取时
 * 迁移为双段结构（不改写磁盘）。其余读错误（如权限）直接上抛——
 * 那种情况下覆盖重写只会雪上加霜。
 */
export async function loadEntries(path = defaultFilePath()): Promise<EntriesFile> {
  let raw: string
  try {
    raw = await readFile(path, 'utf8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return { entries: [], layout: {}, backedUp: false }
    }
    throw error
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    parsed = undefined
  }

  // 旧格式（纯数组）：迁移为新结构的 entries 段。
  if (Array.isArray(parsed)) {
    return { entries: parsed.filter(isValidRecord), layout: {}, backedUp: false }
  }

  if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const candidate = parsed as Record<string, unknown>
    if (Array.isArray(candidate.entries)) {
      return {
        entries: candidate.entries.filter(isValidRecord),
        layout: parseLayoutLeniently(candidate.layout),
        backedUp: false,
      }
    }
  }

  // 损坏（解析失败 / 既非数组也非目录对象）：备份后重置为空目录，
  // 用户可从 .bak 找回手写内容。
  await writeAtomically(`${path}.bak`, raw)
  await writeAtomically(path, EMPTY_CATALOG)
  return { entries: [], layout: {}, backedUp: true }
}

/** 覆盖保存目录文件（size 上限防误写）。 */
export async function saveEntries(
  entries: CatalogRecord[],
  layout: LayoutMap = {},
  path = defaultFilePath(),
): Promise<void> {
  const data = serialize(entries, layout)
  if (Buffer.byteLength(data, 'utf8') > MAX_FILE_BYTES) throw new CatalogLimitError('entries file too large')
  await writeAtomically(path, data)
}
