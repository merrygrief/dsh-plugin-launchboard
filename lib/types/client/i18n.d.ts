/** client runtime locale 服务的结构性镜像（@deepseek-ai/dsh-client-locale）。 */
export interface PaletteLocaleService {
    /** 当前不可变快照（'zh' | 'en'；未来可能扩展）。 */
    getSnapshot(): {
        active: string;
    };
    /** 订阅语言变化 / 词典注册。 */
    subscribe(fn: () => void): () => void;
    /** 注册一个 locale 词典；返回注销函数。 */
    register(ns: string, locale: string, dict: Record<string, string>): () => void;
}
export declare const LOCALE_NS = "paletteBoard";
export declare const enDict: {
    readonly subtitle: "Unified application drawer & plugin registry for DeepSeek Harness";
    readonly registerPlugin: "Register Plugin";
    readonly close: "Close";
    readonly searchPlaceholder: "Search plugins, agent tools, runtimes, notes, actions…";
    readonly allApplications: "All Applications";
    readonly noPluginsYet: "No plugins registered yet";
    readonly noMatch: "No plugins matched \"{query}\"";
    readonly emptyHint: "Client plugins register entries here via ctx.paletteHub.register(…) — or create a custom card with the button below, zero code. The \"?\" button next to the title opens the integration guide.";
    readonly registerCustomPlugin: "Register Custom Plugin";
    readonly entriesRegistered: "{count} entries registered";
    readonly statusMeta: "paletteHub · client-side cordis service";
    readonly keyClose: "Close";
    readonly keyToggle: "Toggle";
    readonly keyExecute: "Execute";
    readonly keyNavigate: "Navigate";
    readonly pinned: "Pinned";
    readonly pinEntry: "Pin to front";
    readonly unpinEntry: "Unpin";
    readonly moveUp: "Move up";
    readonly moveDown: "Move down";
    readonly persistWarning: "Catalog sync failed — recent changes were NOT saved to file";
    readonly loadWarning: "Catalog failed to load — file untouched; changes this session will NOT be saved";
    readonly limitWarning: "Catalog limit reached (200 cards / 256 KB) — recent changes NOT saved; delete some cards to resume";
    readonly launch: "Launch";
    readonly guideButtonTitle: "Integration guide — how other plugins register";
    readonly themeToggleTitle: "Switch appearance (fresh paper / dark glass)";
    readonly boardTone: "Panel color";
    readonly toneNeutral: "Neutral";
    readonly toneMist: "Mist blue";
    readonly toneSage: "Sage";
    readonly toneSand: "Sand yellow";
    readonly paletteBoard: "Palette Board";
    readonly openPalette: "Open Palette Board (⌘K)";
    readonly modalTitle: "Register Palette Entry";
    readonly modalSubtitle: "Expose a quick action onto the 2D Palette Board";
    readonly editEntryTitle: "Edit Palette Entry";
    readonly saveChanges: "Save Changes";
    readonly editEntry: "Edit entry";
    readonly deleteEntry: "Delete entry";
    readonly deleteConfirm: "Delete this palette entry?";
    readonly fieldEntryId: "Entry Unique ID";
    readonly idPlaceholder: "auto-generated if left blank";
    readonly idHint: "Not any existing field — just a name you make up, unique among entries. Leave blank to auto-generate from the title.";
    readonly fieldTitle: "Display Title";
    readonly fieldCategory: "Category";
    readonly fieldDescription: "Description";
    readonly fieldTheme: "Theme Glow";
    readonly fieldBadge: "Badge Tag";
    readonly fieldShortcut: "Shortcut Hint";
    readonly fieldActionLabel: "Action Label";
    readonly cancel: "Cancel";
    readonly registerSubmit: "Register onto Palette Board";
    readonly categoryPlaceholder: "e.g. Third-Party Plugins";
    readonly badgePlaceholder: "e.g. Live";
    readonly shortcutPlaceholder: "e.g. Alt+X";
    readonly colorEmerald: "Emerald Green";
    readonly colorBlue: "Electric Blue";
    readonly colorPurple: "Cosmic Purple";
    readonly colorAmber: "Warm Amber";
    readonly colorRose: "Neon Rose";
    readonly colorCyan: "Cyan Cyber";
    readonly colorIndigo: "Deep Indigo";
    readonly colorViolet: "Soft Violet";
    readonly colorTeal: "Lagoon Teal";
    readonly colorOrange: "Sunset Orange";
    readonly fieldLink: "Page URL (optional)";
    readonly linkPlaceholder: "e.g. /dsa or https://…";
    readonly open: "Open";
    readonly demoAlert: "executed. Fill \"Page URL\" to open a real page, or mount any real UI or service in code.";
    readonly sieveToggleTitle: "Sieve mode: hide dead cards (toggle)";
    readonly sieveHidden: "Sieve: hiding {count} dead card(s)";
    readonly scanButtonTitle: "Scan sidebar footer entries worth adopting";
    readonly emptyScan: "Scan sidebar entries";
    readonly scanTitle: "Scan Sidebar Entries";
    readonly scanSubtitle: "Entries registered in the sidebar footer action area — adopt one to create a card that triggers it on click";
    readonly scanEmpty: "No new adoptable sidebar footer entries";
    readonly scanAdopt: "Adopt";
    readonly scanRescan: "Rescan";
    readonly scanDescription: "Sidebar entry adopted via scan";
    readonly scanCategory: "Sidebar Entries";
    readonly scanTriggerHint: "Adopted card clicks trigger the sidebar \"{label}\" button";
    readonly cardMenuTitle: "More actions";
    readonly sizeToggleTitle: "Panel size: {size} (click to cycle compact / regular / large)";
    readonly sizeCompact: "Compact";
    readonly sizeRegular: "Regular";
    readonly sizeLarge: "Large";
};
export type LocaleKey = keyof typeof enDict;
export declare const zhDict: Record<LocaleKey, string>;
/** attach 宿主 locale 服务（client apply 内调用；dispose 时传 undefined 摘除）。 */
export declare function attachLocale(service: PaletteLocaleService | undefined): void;
/** detach（fiber 卸载时调用，避免悬挂引用）。 */
export declare function detachLocale(): void;
/** 当前 active locale（宿主未就绪时回退 'en'）。 */
export declare function getActiveLocale(): string;
/** 订阅 locale 变化（透传宿主服务；未 attach 时为 no-op）。 */
export declare function subscribeLocale(listener: () => void): () => void;
/** 组件用：订阅当前语言，变化触发重渲染。 */
export declare function useLocale(): string;
/** 取词：zh / en 按 active locale；带 {name} 占位符替换。 */
export declare function t(key: LocaleKey, params?: Record<string, string | number>): string;
