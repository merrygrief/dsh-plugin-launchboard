import type { PaletteHubService, PaletteItem } from '../types.ts';
interface RegisterModalProps {
    store: PaletteHubService;
    isOpen: boolean;
    onClose: () => void;
    /** 编辑模式：回填的目标条目（自定义卡片）；null = 新建。 */
    editing?: PaletteItem | null;
    /** 新建预填（扫描收编）：非表单字段的 footerTrigger 也由此注入。 */
    preset?: RegisterPreset | null;
}
/** 扫描收编的预填内容（仅新建模式；编辑模式以既有条目为准）。 */
export interface RegisterPreset {
    title: string;
    description?: string;
    category?: string;
    footerTrigger: string[];
}
export declare function RegisterModal({ store, isOpen, onClose, editing, preset }: RegisterModalProps): import("react").JSX.Element | null;
export {};
