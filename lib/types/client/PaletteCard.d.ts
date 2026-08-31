import type { PaletteItem } from '../types.ts';
interface PaletteCardProps {
    item: PaletteItem;
    /** 键盘导航焦点（roving tabindex：仅焦点卡 tabIndex=0）。 */
    focused?: boolean;
    onExecute: (id: string) => void;
    onPin?: (item: PaletteItem) => void;
    onMove?: (item: PaletteItem, delta: -1 | 1) => void;
    onEdit?: (item: PaletteItem) => void;
    onDelete?: (item: PaletteItem) => void;
}
export declare function PaletteCard({ item, focused, onExecute, onPin, onMove, onEdit, onDelete }: PaletteCardProps): import("react").JSX.Element;
export {};
