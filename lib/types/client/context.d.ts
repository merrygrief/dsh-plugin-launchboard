/**
 * client 半的 Context 面：与 dsh-better-sidebar 相同的交集模式
 * （vendored cordis Context ∩ 本插件用到的结构性服务面，不做
 * declare module 重述以避开 TS2717）。文件保持在 client 可达声明图内，
 * 零 Node 依赖。
 */
import type { Context as CordisContext } from '@deepseek-ai/cordis';
import type { PaletteHubService } from '../types.ts';
import type { PaletteLocaleService } from './i18n.ts';
/** `ctx.slots.register` 的选项面（结构性子集；children/inject 等按需）。 */
export interface PaletteSlotRegisterOptions {
    name: string;
    key?: string;
    id?: string;
    order?: number;
    label?: string | (() => string);
    /** 业务面工厂：返回值作为组件 props 注入（来自 apply 闭包）。 */
    inject?: (...args: unknown[]) => Record<string, unknown>;
    children?: Record<string, unknown>;
}
/** slots 注册表的存储条目面（结构性子集；扫描只读 id / label）。 */
export interface PaletteSlotStoredEntry {
    options?: {
        id?: string;
        label?: string | (() => string);
    };
}
/** client slots 服务面（register 返回 disposer；inject 等待声明方）。 */
export interface PaletteSlotsService {
    register(options: PaletteSlotRegisterOptions, component: unknown): () => void;
    /** 对 slot 的每个声明生命周期运行回调（slot 未声明时为 no-op）。 */
    inject(key: string, callback: () => () => void): () => void;
    /**
     * 幂等列举一个 slot 的现役注册（遮蔽胜者，ledger 序）。宿主较新版本
     * 才有；缺失时扫描发现器回退空列表（见 scan.ts）。
     */
    entriesOfSlot?(key: string): readonly PaletteSlotStoredEntry[];
}
export interface PaletteClientContextShape {
    /** client slot 注册表（侧栏 footer 入口用）。 */
    slots: PaletteSlotsService;
    /** 宿主 locale 服务（i18n 跟随 dsh 语言）。 */
    locale: PaletteLocaleService;
    /** 本插件发布的服务（client apply 内 provide；对消费插件恒就绪）。 */
    paletteHub: PaletteHubService;
}
export type Context = CordisContext & PaletteClientContextShape;
/** 消费插件增强：`import type {} from 'dsh-plugin-palette-board/client'`
 *  之后，`ctx.paletteHub` 在 `@deepseek-ai/cordis` 的 Context 上可见。 */
declare module '@deepseek-ai/cordis' {
    interface Context {
        paletteHub: PaletteHubService;
    }
}
