export interface FooterEntryProps {
    /** shell 侧栏展开态传 true；rail 收起态缺省。 */
    wide?: boolean;
    /** slot inject 注入：打开调色盘。 */
    open?: () => void;
}
export declare function FooterEntry({ wide, open }: FooterEntryProps): import("react").JSX.Element;
