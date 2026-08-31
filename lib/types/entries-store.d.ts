/** JSON 里的一条卡片记录（client 半与文件共用同一形状）。 */
export interface CatalogRecord {
    id: string;
    title: string;
    description: string;
    category?: string;
    color?: string;
    badge?: string;
    shortcut?: string;
    actionLabel?: string;
    /** link 型：点击新标签页打开的页面路径。 */
    link?: string;
    /** 触发型：目标插件侧栏 footer 按钮的匹配文本（其双语词典）。 */
    footerTrigger?: string[];
    /** 排序权重（小者在前；缺省 50）。 */
    order?: number;
    /** 置顶到网格最前。 */
    pinned?: boolean;
}
/**
 * 布局记录：插件卡片上用户的布局决定。字段缺省 = 沿用插件注册时的
 * 自带值；pinned: false 是显式值（覆盖插件声明的置顶）。
 */
export interface LayoutRecord {
    order?: number;
    pinned?: boolean;
}
/** 布局段的整体形状（键 = 插件卡片 id）。 */
export type LayoutMap = Record<string, LayoutRecord>;
/**
 * 目录上限错误（200 卡 / 200 布局键 / 256KB 文件）。上限的唯一权威在
 * 存储层；host 路由把它映射为 413，客户端据此弹「上限」警告。
 */
export declare class CatalogLimitError extends Error {
    constructor(message: string);
}
/** 校验 client PUT 来的记录数组（宽松：未知字段原样保留，后续可扩展）。 */
export declare function sanitizeEntries(candidate: unknown): CatalogRecord[];
/** 校验 client PUT 来的布局段（严格：形状不对即拒收整段）。 */
export declare function sanitizeLayout(candidate: unknown): LayoutMap;
export interface EntriesFile {
    /** 当前卡片记录（损坏/缺文件时为空数组）。 */
    entries: CatalogRecord[];
    /** 当前布局记录（损坏/缺文件时为空对象）。 */
    layout: LayoutMap;
    /** 本次读取是否因文件损坏先做了 .bak 备份。 */
    backedUp: boolean;
}
/**
 * 读取目录文件。文件不存在 → 空目录（不落盘，首次 PUT 才创建）；
 * JSON 损坏或既非数组又非 {entries, layout} 对象 → 备份原文件为
 * `<path>.bak` 再重置为空目录文件。v1.6–v1.7 的纯数组文件在读取时
 * 迁移为双段结构（不改写磁盘）。其余读错误（如权限）直接上抛——
 * 那种情况下覆盖重写只会雪上加霜。
 */
export declare function loadEntries(path?: string): Promise<EntriesFile>;
/** 覆盖保存目录文件（size 上限防误写）。 */
export declare function saveEntries(entries: CatalogRecord[], layout?: LayoutMap, path?: string): Promise<void>;
