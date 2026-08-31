export type PaletteSize = 'compact' | 'regular' | 'large';
export declare function getSize(): PaletteSize;
export declare function setSize(size: PaletteSize): void;
/** 在三档之间循环切换。 */
export declare function cycleSize(): void;
export declare function subscribeSize(listener: () => void): () => void;
/** 组件用：订阅当前尺寸档，变化触发重渲染。 */
export declare function useSize(): PaletteSize;
