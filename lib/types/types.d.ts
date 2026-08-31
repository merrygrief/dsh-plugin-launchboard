/**
 * dsh-plugin-palette-board 共享类型面：host 半与 client 半都从这里取
 * （re-export 自包根入口）。本文件在 client 可达声明图内，必须保持
 * 零 Node 依赖、零运行时 React 依赖——react 只以 type-only 形式出现，
 * 编译时全部擦除。
 */
import type { ComponentType, ReactNode } from 'react';
/** 卡片强调色（光晕 / 描边 / 徽章的主题键）。 */
export type PaletteAccentColor = 'blue' | 'purple' | 'emerald' | 'amber' | 'rose' | 'cyan' | 'indigo' | 'violet' | 'teal' | 'orange';
export interface PaletteItem {
    /** 唯一 id；建议带包前缀（如 'my-plugin:action'），重复注册按 id 覆盖。 */
    id: string;
    /** 展示标题。 */
    title: string;
    /** 一句话描述（卡片正文 + 搜索匹配域）。 */
    description: string;
    /** 图标组件（任意 24x24 线性风格 React SVG 组件）；缺省自带 Sparkles。 */
    icon?: ComponentType<{
        className?: string;
    }>;
    /** 分类分组（例如 'Developer Tools'、'AI & Agents'、'第三方插件'）。 */
    category?: string;
    /** 强调色主题（默认 'blue'）。 */
    color?: PaletteAccentColor;
    /** 角标文本（如 'Live'、'New'、'v1.2'）。 */
    badge?: string;
    /** 快捷键提示文本（仅展示；全局快捷键由各插件自行注册）。 */
    shortcut?: string;
    /** 排序权重（小者在前；默认 50）。 */
    order?: number;
    /** 置顶到网格最前。 */
    pinned?: boolean;
    /** 悬停动作文案（默认 'Launch'）。 */
    actionLabel?: string;
    /** 点击卡片 / 回车执行时的回调。 */
    onClick: (ctx?: unknown) => void | Promise<void>;
    /** 自定义角标渲染（优先于 badge 文本）。 */
    renderCustomBadge?: () => ReactNode;
    /** 任意元数据（原样透传给 onClick 回调的 ctx 参数）。 */
    metadata?: Record<string, unknown>;
}
/** store 快照（useSyncExternalStore 的不可变快照；变更时整体替换）。 */
export interface PaletteHubState {
    isOpen: boolean;
    searchQuery: string;
    selectedCategory: string;
    items: readonly PaletteItem[];
}
/**
 * paletteHub 服务面：client 半经 `ctx.provide('paletteHub', ...)` 发布，
 * 其他 client 插件声明 `inject = ['paletteHub']` 后通过
 * `ctx.paletteHub.register(...)` 把入口挂上调色盘。
 */
export interface PaletteHubService {
    /** 注册一个入口（同 id 覆盖）；返回注销函数。 */
    register(item: PaletteItem): () => void;
    /** 按 id 注销一个入口。 */
    unregister(id: string): void;
    /** 按 id 查找入口。 */
    getItem(id: string): PaletteItem | undefined;
    /** 当前全部入口（排序后）。 */
    getAllItems(): readonly PaletteItem[];
    /** 打开调色盘。 */
    open(): void;
    /** 关闭调色盘。 */
    close(): void;
    /** 切换可见性。 */
    toggle(): void;
    /** 是否打开。 */
    isOpen(): boolean;
    /** 订阅状态变化（供 useSyncExternalStore 使用）；返回退订函数。 */
    subscribe(listener: () => void): () => void;
    /** 当前不可变快照。 */
    getSnapshot(): PaletteHubState;
    /** 设置搜索词。 */
    setSearchQuery(query: string): void;
    /** 设置分类过滤（'all' 为全部）。 */
    setSelectedCategory(category: string): void;
    /** 按 id 执行入口（收起面板、调用 onClick；异常捕获上报）。 */
    execute(id: string): void;
    /** 释放监听者（client 半随 fiber 卸载调用）。 */
    dispose(): void;
}
