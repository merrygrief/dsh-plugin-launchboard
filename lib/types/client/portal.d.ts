import type { PaletteHubService } from '../types.ts';
import type { CatalogSyncState } from './catalog.ts';
import type { PaletteLayoutOverrides } from './layout.ts';
import type { ScanCandidate } from './scan.ts';
export declare function mountPalettePortal(store: PaletteHubService, sync?: {
    state: CatalogSyncState;
    subscribe: (listener: () => void) => () => void;
}, layout?: PaletteLayoutOverrides, discoverFooterEntries?: () => readonly ScanCandidate[]): () => void;
