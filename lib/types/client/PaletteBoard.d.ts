import type { PaletteHubService } from '../types.ts';
import type { CatalogSyncState } from './catalog.ts';
import type { PaletteLayoutOverrides } from './layout.ts';
import type { ScanCandidate } from './scan.ts';
interface PaletteBoardProps {
    store: PaletteHubService;
    /** 目录同步状态（PUT 失败警告）；host 侧不可达时省略。 */
    sync?: {
        state: CatalogSyncState;
        subscribe: (listener: () => void) => () => void;
    };
    /** 布局记录容器（插件卡片的置顶/调序写入 layout 段）；host 侧不可达时省略。 */
    layout?: PaletteLayoutOverrides;
    /** 侧栏 footer 动作发现器（slots 注册表快照）；省略时扫描恒为空。 */
    discoverFooterEntries?: () => readonly ScanCandidate[];
}
export declare function PaletteBoard({ store, sync, layout, discoverFooterEntries }: PaletteBoardProps): import("react").JSX.Element | null;
export {};
