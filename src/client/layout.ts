/**
 * 布局记录容器（client 半）：插件卡片上用户的布局决定（order / pinned）
 * 的内存真源。目录文件加载时 replaceAll 灌入；用户对插件卡片置顶 /
 * 调序时写入；catalog 每次 PUT 把整表序列化进文件的 layout 段。
 *
 * 容器是活引用（非快照）：store 注册插件卡片时经 getLayoutOverride
 * 实时查询——晚于目录加载才激活的插件同样能套用已固化的布局。这是
 * 与 PaletteHubStore 同源的工厂纪律：每激活一个实例创建一个，禁止
 * 模块级单例。
 */

/** 单条布局记录（与文件 layout 段同形；字段缺省 = 沿用插件自带值）。 */
export interface PaletteLayoutRecord {
  order?: number
  pinned?: boolean
}

export interface PaletteLayoutOverrides {
  get(id: string): PaletteLayoutRecord | undefined
  /** 写入/覆盖一条记录（置顶 / 调序的唯一写入口）。 */
  set(id: string, record: PaletteLayoutRecord): void
  /** 目录加载后整体灌入（清空旧表）。 */
  replaceAll(records: Record<string, PaletteLayoutRecord>): void
  /** 序列化快照（PUT 时取用）。 */
  toMap(): Record<string, PaletteLayoutRecord>
}

export function createLayoutOverrides(): PaletteLayoutOverrides {
  let records: Record<string, PaletteLayoutRecord> = {}
  return {
    get(id) {
      return records[id]
    },
    set(id, record) {
      records = { ...records, [id]: record }
    },
    replaceAll(next) {
      records = { ...next }
    },
    toMap() {
      return { ...records }
    },
  }
}
