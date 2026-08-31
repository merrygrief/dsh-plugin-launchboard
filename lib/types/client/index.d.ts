/**
 * dsh-plugin-palette-board client half：浏览器半边入口，由宿主 web 壳经
 * 模块系统加载（window.__ModuleLoader__.load，见 tsdown.config.ts 的
 * banner/footer 包装）。
 *
 * 职责：
 * 1. 创建 PaletteHubStore（每激活一个实例）并以 `paletteHub` 服务发布
 *    ——任何 client 插件 `inject = ['paletteHub']` 后即可
 *    `ctx.paletteHub.register(…)` 把入口挂上调色盘；
 * 2. 注册全局快捷键（⌘K / Ctrl+K / Alt+Space 唤出，Esc 关闭）；
 * 3. 向 document.body 挂载调色盘 portal（全屏悬浮层，不进 shell 布局）；
 * 4. 向侧栏 `sidebar.footer.action` slot 注册可见入口（设置按钮上方，
 *    rail 收起态为圆形图标）。
 *
 * 所有注册都包在 ctx.effect 里：fiber 卸载（HMR / 插件禁用）时
 * disposer 自动撤销，重激活干净重建。
 */
import type { Context } from './context.ts';
import './tokens-paper.css';
import './palette.module.css';
/** 依赖的 client 服务：slots（侧栏 footer 入口）+ locale（i18n 跟随 dsh 语言）。 */
export declare const inject: string[];
export declare function apply(ctx: Context): void;
export { createPaletteHubStore } from './store.ts';
export type { Context } from './context.ts';
export type { PaletteAccentColor, PaletteHubService, PaletteHubState, PaletteItem } from '../types.ts';
