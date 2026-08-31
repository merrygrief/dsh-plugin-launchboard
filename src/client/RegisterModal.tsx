/**
 * 运行时注册 / 编辑自定义卡片：不写一行插件代码就能把一个快捷动作挂上
 * 调色盘（演示 paletteHub.register 的最小入参）；编辑模式下回填既有
 * 自定义卡片（metadata.stored），保存即按 id 覆盖注册（id 变动则先注销
 * 旧 id）；扫描收编经 preset 预填（footerTrigger 非表单字段，随 preset
 * 注入 metadata 并成为点击行为）。置顶 / 排序权重（pinned / order）不
 * 属于表单字段，编辑时原样透传保留。文案经 i18n 跟随 dsh 语言。
 *
 * 模态语义：role="dialog" + aria-modal + Tab 焦点陷阱；打开时记住唤出
 * 前的焦点元素、关闭时归还。Esc 由本组件自挂监听（capture 阶段截停，
 * 不触碰全局层对可编辑元素的 Esc 豁免规则）。
 */
import { useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import type { PaletteAccentColor, PaletteHubService, PaletteItem } from '../types.ts'
import { triggerFooterButton } from './catalog.ts'
import { t, useLocale } from './i18n.ts'
import type { LocaleKey } from './i18n.ts'
import { PlusIcon, SparklesIcon, XIcon } from './icons.tsx'
import css from './palette.module.css'

interface RegisterModalProps {
  store: PaletteHubService
  isOpen: boolean
  onClose: () => void
  /** 编辑模式：回填的目标条目（自定义卡片）；null = 新建。 */
  editing?: PaletteItem | null
  /** 新建预填（扫描收编）：非表单字段的 footerTrigger 也由此注入。 */
  preset?: RegisterPreset | null
}

/** 扫描收编的预填内容（仅新建模式；编辑模式以既有条目为准）。 */
export interface RegisterPreset {
  title: string
  description?: string
  category?: string
  footerTrigger: string[]
}

const ACCENT_OPTIONS: ReadonlyArray<{ value: PaletteAccentColor; labelKey: LocaleKey }> = [
  { value: 'emerald', labelKey: 'colorEmerald' },
  { value: 'blue', labelKey: 'colorBlue' },
  { value: 'purple', labelKey: 'colorPurple' },
  { value: 'amber', labelKey: 'colorAmber' },
  { value: 'rose', labelKey: 'colorRose' },
  { value: 'cyan', labelKey: 'colorCyan' },
  { value: 'indigo', labelKey: 'colorIndigo' },
  { value: 'violet', labelKey: 'colorViolet' },
  { value: 'teal', labelKey: 'colorTeal' },
  { value: 'orange', labelKey: 'colorOrange' },
]

export function RegisterModal({ store, isOpen, onClose, editing = null, preset = null }: RegisterModalProps) {
  const locale = useLocale()
  const [id, setId] = useState(editing?.id ?? '')
  const [title, setTitle] = useState(editing?.title ?? preset?.title ?? 'My Custom Tool')
  const [description, setDescription] = useState(
    editing?.description ?? preset?.description ?? 'Inspect active container telemetry and stream custom logs.',
  )
  const [category, setCategory] = useState(editing?.category ?? preset?.category ?? 'Third-Party Plugins')
  const [color, setColor] = useState<PaletteAccentColor>(editing?.color ?? 'emerald')
  const [badge, setBadge] = useState(editing?.badge ?? 'Custom')
  const [shortcut, setShortcut] = useState(editing?.shortcut ?? 'Alt+X')
  const [actionLabel, setActionLabel] = useState(editing?.actionLabel ?? 'Execute')
  const [link, setLink] = useState(() => (typeof editing?.metadata?.link === 'string' ? (editing.metadata.link as string) : ''))
  const dialogRef = useRef<HTMLDivElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)
  // onClose 每次父渲染都是新闭包；经 ref 取用，Esc 副作用只随 isOpen 走，
  // 避免父组件重渲染时拆装监听 / 重抢焦点。
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  // 模态打开期间：记住并最终归还焦点；Esc 自挂监听（capture 截停，IME
  // 组合期不抢），避免「弹窗内按 Esc 毫无反应」。
  useEffect(() => {
    if (!isOpen) return
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const firstField = dialogRef.current?.querySelector<HTMLElement>('input, select, textarea')
    firstField?.focus()
    const handleKeyDown = (event: globalThis.KeyboardEvent): void => {
      if (event.key === 'Escape' && !event.isComposing) {
        event.preventDefault()
        event.stopPropagation()
        onCloseRef.current()
      }
    }
    window.addEventListener('keydown', handleKeyDown, true)
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true)
      restoreFocusRef.current?.focus()
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSubmit = (event: FormEvent): void => {
    event.preventDefault()
    if (title.trim() === '') return
    const finalTitle = title.trim()
    const finalLink = link.trim()
    // ID 不是任何插件的既有字段——就是注册者随口起的名字，只需目录内
    // 唯一；留空时按标题自动生成一个带随机后缀的。
    const slug =
      finalTitle
        .toLowerCase()
        .replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'entry'
    const finalId = id.trim() !== '' ? id.trim() : `custom-${slug}-${Date.now().toString(36)}`

    // metadata 透传编辑对象的未知字段（footerTrigger 等），并按输入维护
    // link：填了就写、清空就删，stored 标记恒在（目录文件条目才可编辑）。
    // 扫描预填的 footerTrigger 不占表单字段，在此注入（编辑模式不注入，
    // 以既有条目透传为准）。
    const metadata: Record<string, unknown> = { ...(editing?.metadata ?? {}), stored: true }
    if (editing === null && preset !== null) metadata.footerTrigger = preset.footerTrigger
    if (finalLink !== '') metadata.link = finalLink
    else delete metadata.link

    const next: PaletteItem = {
      id: finalId,
      title: finalTitle,
      description: description.trim(),
      category: category.trim() === '' ? 'Custom Plugins' : category.trim(),
      color,
      badge: badge.trim() === '' ? undefined : badge.trim(),
      shortcut: shortcut.trim() === '' ? undefined : shortcut.trim(),
      actionLabel: actionLabel.trim() === '' ? t('open') : actionLabel.trim(),
      // 置顶 / 排序权重不是表单字段：编辑时原样保留，避免编辑一次就丢排序。
      ...(editing?.pinned === true ? { pinned: true } : {}),
      ...(typeof editing?.order === 'number' ? { order: editing.order } : {}),
      icon: SparklesIcon,
      metadata,
      onClick: () => {
        // 填了页面链接：直接新标签页打开（任何插件 web UI 的零代码接入）。
        if (finalLink !== '') {
          window.open(finalLink, '_blank', 'noopener')
          return
        }
        // 扫描收编（或手写目录）带 footerTrigger：点击转触发目标按钮。
        const triggers = metadata.footerTrigger
        if (Array.isArray(triggers) && triggers.length > 0) {
          triggerFooterButton(triggers as string[])
          return
        }
        // 未填：演示行为，标示可在此挂载真实 UI / 服务。
        window.alert(`🎉 ${finalTitle} — ${t('demoAlert')}`)
      },
    }

    // 编辑模式且改了 id：先注销旧条目再注册新的（注册本身按 id 覆盖）。
    if (editing !== null && editing.id !== finalId) {
      store.unregister(editing.id)
    }
    store.register(next)
    onClose()
  }

  /** Tab 焦点陷阱圈在弹窗内（stopPropagation：面板层陷阱不再接手）。 */
  const handleTrapKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key !== 'Tab') return
    const dialog = dialogRef.current
    if (dialog === null) return
    const focusables = dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )
    if (focusables.length === 0) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (first === undefined || last === undefined) return
    const active = document.activeElement
    const inside = active instanceof HTMLElement && dialog.contains(active)
    if (event.shiftKey) {
      if (!inside || active === first) {
        event.preventDefault()
        event.stopPropagation()
        last.focus()
      }
    } else if (!inside || active === last) {
      event.preventDefault()
      event.stopPropagation()
      first.focus()
    }
  }

  return (
    <div
      className={css.modalOverlay}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className={css.modal}
        role="dialog"
        aria-modal="true"
        aria-label={editing !== null ? t('editEntryTitle') : t('modalTitle')}
        onKeyDown={handleTrapKeyDown}
        onClick={(event) => event.stopPropagation()}
      >
        <header className={css.modalHeader}>
          <div className={css.modalBrand}>
            <div className={css.modalIcon}>
              <PlusIcon size={16} />
            </div>
            <div>
              <h3 className={css.modalTitle}>{editing !== null ? t('editEntryTitle') : t('modalTitle')}</h3>
              <p className={css.modalSubtitle}>{t('modalSubtitle')}</p>
            </div>
          </div>
          <button type="button" className={css.modalClose} onClick={onClose} title={t('close')}>
            <XIcon size={16} />
          </button>
        </header>

        <form className={css.form} onSubmit={handleSubmit}>
          <div>
            <label className={css.label} htmlFor="pb-register-id">{t('fieldEntryId')}</label>
            <input
              id="pb-register-id"
              type="text"
              className={`${css.input} ${css.mono}`}
              value={id}
              onChange={(event) => setId(event.target.value)}
              placeholder={t('idPlaceholder')}
            />
            <p className={css.fieldHint}>{t('idHint')}</p>
          </div>

          <div className={css.fieldRow2}>
            <div>
              <label className={css.label} htmlFor="pb-register-title">{t('fieldTitle')}</label>
              <input
                id="pb-register-title"
                type="text"
                className={css.input}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
              />
            </div>
            <div>
              <label className={css.label} htmlFor="pb-register-category">{t('fieldCategory')}</label>
              <input
                id="pb-register-category"
                type="text"
                className={css.input}
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder={t('categoryPlaceholder')}
              />
            </div>
          </div>

          <div>
            <label className={css.label} htmlFor="pb-register-desc">{t('fieldDescription')}</label>
            <textarea
              id="pb-register-desc"
              className={css.textArea}
              rows={2}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <div className={css.fieldRow3}>
            <div>
              <label className={css.label} htmlFor="pb-register-color">{t('fieldTheme')}</label>
              <select
                id="pb-register-color"
                className={css.select}
                value={color}
                onChange={(event) => setColor(event.target.value as PaletteAccentColor)}
              >
                {ACCENT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{t(option.labelKey)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={css.label} htmlFor="pb-register-badge">{t('fieldBadge')}</label>
              <input
                id="pb-register-badge"
                type="text"
                className={css.input}
                value={badge}
                onChange={(event) => setBadge(event.target.value)}
                placeholder={t('badgePlaceholder')}
              />
            </div>
            <div>
              <label className={css.label} htmlFor="pb-register-shortcut">{t('fieldShortcut')}</label>
              <input
                id="pb-register-shortcut"
                type="text"
                className={`${css.input} ${css.mono}`}
                value={shortcut}
                onChange={(event) => setShortcut(event.target.value)}
                placeholder={t('shortcutPlaceholder')}
              />
            </div>
          </div>

          <div>
            <label className={css.label} htmlFor="pb-register-action">{t('fieldActionLabel')}</label>
            <input
              id="pb-register-action"
              type="text"
              className={css.input}
              value={actionLabel}
              onChange={(event) => setActionLabel(event.target.value)}
              placeholder={t('launch')}
            />
          </div>

          <div>
            <label className={css.label} htmlFor="pb-register-link">{t('fieldLink')}</label>
            <input
              id="pb-register-link"
              type="text"
              className={`${css.input} ${css.mono}`}
              value={link}
              onChange={(event) => setLink(event.target.value)}
              placeholder={t('linkPlaceholder')}
            />
            {preset !== null && editing === null && (
              <p className={css.fieldHint}>{t('scanTriggerHint', { label: preset.footerTrigger[0] ?? '' })}</p>
            )}
          </div>

          <div className={css.formFooter}>
            <button type="button" className={css.btnGhost} onClick={onClose}>{t('cancel')}</button>
            <button type="submit" className={css.btnPrimary}>
              {editing !== null ? t('saveChanges') : t('registerSubmit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
