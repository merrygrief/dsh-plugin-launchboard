import type { ScanCandidate } from './scan.ts';
interface ScanModalProps {
    isOpen: boolean;
    /** 未被覆盖的候选（父组件扫描时算好；空列表渲染空态）。 */
    candidates: readonly ScanCandidate[];
    onClose: () => void;
    /** 收编一个候选：父组件转开预填的注册弹窗。 */
    onAdopt: (candidate: ScanCandidate) => void;
    /** 重新扫描。 */
    onRescan: () => void;
}
export declare function ScanModal({ isOpen, candidates, onClose, onAdopt, onRescan }: ScanModalProps): import("react").JSX.Element | null;
export {};
