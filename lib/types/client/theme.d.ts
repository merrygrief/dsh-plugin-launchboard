export type PaletteTheme = 'fresh' | 'glass';
export declare function getTheme(): PaletteTheme;
export declare function setTheme(theme: PaletteTheme): void;
/** 在两个主题之间循环切换。 */
export declare function cycleTheme(): void;
export declare function subscribeTheme(listener: () => void): () => void;
/** 组件用：订阅当前主题，变化触发重渲染。 */
export declare function useTheme(): PaletteTheme;
