/**
 * 侧栏 footer 入口：注册到 shell 的 `sidebar.footer.action` slot
 * （侧栏底部、设置按钮上方；rail 收起态渲染为圆形图标）。经由 slot
 * inject 面拿到 apply 闭包里的 open 回调——组件本身不接触 store。
 * 样式对齐 dsh-dsa-lite 的入口约定并消费 dsh 别名令牌以跟随皮肤；
 * 文案经 useLocale 跟随 dsh 语言实时切换。
 */
import { LayoutGridIcon } from './icons.tsx'
import { t, useLocale } from './i18n.ts'
import css from './palette.module.css'

export interface FooterEntryProps {
  /** shell 侧栏展开态传 true；rail 收起态缺省。 */
  wide?: boolean
  /** slot inject 注入：打开调色盘。 */
  open?: () => void
}

export function FooterEntry({ wide, open }: FooterEntryProps) {
  useLocale()
  const className = wide === true ? css.footerEntry : `${css.footerEntry} ${css.footerRail}`
  return (
    <button
      type="button"
      className={className}
      data-dsh-palette-footer=""
      onClick={() => open?.()}
      title={t('openPalette')}
      aria-label={t('openPalette')}
    >
      <span className={css.footerIcon}>
        <LayoutGridIcon size={wide === true ? 15 : 18} />
      </span>
      {wide === true && <span className={css.footerLabel}>{t('paletteBoard')}</span>}
    </button>
  )
}
