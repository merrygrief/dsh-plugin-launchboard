/**
 * 全局快捷键：⌘K / Ctrl+K 与 Alt+Space 唤出/收起调色盘，Esc 关闭。
 * 独立于 store（store 保持纯状态容器）；disposer 随 client fiber 卸载，
 * HMR / 插件禁用时自动摘除监听。
 */
import type { PaletteHubService } from '../types.ts';
export declare function registerShortcuts(store: PaletteHubService): () => void;
