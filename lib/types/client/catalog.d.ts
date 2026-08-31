/**
 * 卡片目录（client 半）：调色盘的持久数据都住在宿主固化的 JSON 文件
 * （~/.dsh/storages/palette-board.json，经 /palette-board/api/entries
 * GET / PUT 访问，{ entries, layout } 双段）。启动时拉取并注册 entries；
 * layout 灌入布局容器（store 注册插件卡片时套用）。此后任何新增 /
 * 编辑 / 删除 / 置顶 / 调序都会把最新两段 PUT 回文件——全部实时固化，
 * 刷新 / 重启后原样恢复。同步失败经 sync reporter 上报状态条，按类别分列：
 * PUT 回写失败（put）/ 启动读取失败（load，本次改动不保存、文件未动）/
 * 超上限被宿主 413 拒收（limit，200 卡 / 256KB，删减后自动恢复）。
 *
 * 记录形状与文件一致（见 entries-store.ts）；link 型点击开页面，
 * footerTrigger 型点击转触发目标插件侧栏按钮，两者皆无则为演示动作。
 * 筛模式的失效探测（findDeadCardIds）也复用这里的按钮匹配原语。
 */
import type { PaletteHubService, PaletteItem } from '../types.ts';
import type { PaletteLayoutOverrides } from './layout.ts';
/** 目录同步失败类别（状态条分列提示）。 */
export type CatalogSyncFailure = 'put' | 'load' | 'limit';
/** 目录同步状态（每激活一个实例，由 client apply 创建并下发）。 */
export interface CatalogSyncState {
    /**
     * false = 同步正常；否则为最近一次失败类别：put = 回写失败；
     * load = 启动读取失败（本次改动不会保存，文件未动）；
     * limit = 超上限被宿主 413 拒收（200 卡 / 256KB，删减后自动恢复）。
     */
    failed: false | CatalogSyncFailure;
}
/**
 * 目录同步状态的最小可订阅容器：loadCatalog 写，PaletteBoard 经
 * useSyncExternalStore 读。与 PaletteHubStore 同一工厂纪律，禁止模块级单例。
 */
export declare function createCatalogSync(): {
    state: CatalogSyncState;
    setFailed: (failed: false | CatalogSyncFailure) => void;
    subscribe: (listener: () => void) => () => void;
};
/**
 * 按文本 / aria-label 精确匹配（不区分大小写）找一个可点击元素。先在
 * 侧栏 footer 动作区内找（footerTrigger 卡的目标宇宙，与扫描口径同
 * 源）；锚不在 DOM 的瞬间（布局重组）才回退全页——避免同名按钮
 * （会话、正文控件）被误触发。
 */
export declare function findFooterButton(labels: readonly string[] | undefined): HTMLElement | null;
export declare function triggerFooterButton(labels: readonly string[] | undefined): void;
/**
 * 筛模式的失效探测：footerTrigger 卡查触发按钮是否还在 DOM；同源
 * link 卡发 HEAD 探测（仅 404/410 判死，探测异常一律视为存活——
 * 筛模式宁可漏藏不可误藏）。外链（CORS 不可判）与演示卡视为存活。
 */
export declare function findDeadCardIds(items: readonly PaletteItem[], signal?: AbortSignal): Promise<ReadonlySet<string>>;
/**
 * 拉取目录文件并注册全部卡片；layout 灌入布局容器后把覆盖套用到已
 * 注册的卡片（目录加载完成前抢先注册的插件卡片）。此后跟踪 store
 * 变更把两段实时 PUT 回文件（失败经 sync reporter 上报状态条）。返回
 * disposer（fiber 卸载：退订 + 撤销本批注册）。
 */
export declare function loadCatalog(store: PaletteHubService, sync?: ReturnType<typeof createCatalogSync>, layout?: PaletteLayoutOverrides): () => void;
