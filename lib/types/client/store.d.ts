/**
 * PaletteHub store：调色盘状态的唯一真源（每激活一个实例，由 client
 * apply 创建——官方 createXXXStore() 工厂规则，禁止模块级单例）。
 * 纯状态容器：不触碰 window/document；全局快捷键在 shortcuts.ts，
 * React 挂载在 portal.tsx。方法间互调走词法引用 `store.*`（消费插件
 * 解构方法也不失效）。
 */
import type { PaletteHubService } from '../types.ts';
import type { PaletteLayoutRecord } from './layout.ts';
export interface PaletteStoreOptions {
    /**
     * 布局覆盖查询（目录 layout 段的活引用）：注册插件卡片时若该 id
     * 有用户固化的 order / pinned 决定，则覆盖插件自带值——插件每次
     * 会话重新注册都能回到用户排定的位置。缺省不覆盖。
     */
    getLayoutOverride?: (id: string) => PaletteLayoutRecord | undefined;
}
export declare function createPaletteHubStore(options?: PaletteStoreOptions): PaletteHubService;
