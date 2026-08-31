/**
 * 扫描子窗口：以列表形式展示侧栏 footer 动作区「可收编」的入口
 * （sidebar.footer.action 现役注册，未被任何 footerTrigger 卡覆盖；
 * 发现逻辑见 scan.ts）。每行一个「收编」按钮——经预设内容打开注册
 * 弹窗，用户确认后落盘。模态纪律与 RegisterModal 同款：
 * role="dialog" + aria-modal + Tab 焦点陷阱、Esc capture 截停、
 * 打开时记住并最终归还焦点。
 */
import { useEffect, useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { PlusIcon, ScanSearchIcon, XIcon } from './icons.tsx'
import { t } from './i18n.ts'
import type { ScanCandidate } from './scan.ts'
import css from './palette.module.css'

interface ScanModalProps {
  isOpen: boolean
  /** 未被覆盖的候选（父组件扫描时算好；空列表渲染空态）。 */
  candidates: readonly ScanCandidate[]
  onClose: () => void
  /** 收编一个候选：父组件转开预填的注册弹窗。 */
  onAdopt: (candidate: ScanCandidate) => void
  /** 重新扫描。 */
  onRescan: () => void
}

export function ScanModal({ isOpen, candidates, onClose, onAdopt, onRescan }: ScanModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)
  // onClose 每次父渲染都是新闭包；经 ref 取用，Esc 副作用只随 isOpen 走。
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!isOpen) return
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const timer = window.setTimeout(() => {
      dialogRef.current?.querySelector<HTMLElement>('button:not([disabled])')?.focus()
    }, 50)
    const handleKeyDown = (event: globalThis.KeyboardEvent): void => {
      if (event.key === 'Escape' && !event.isComposing) {
        event.preventDefault()
        event.stopPropagation()
        onCloseRef.current()
      }
    }
    window.addEventListener('keydown', handleKeyDown, true)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', handleKeyDown, true)
      restoreFocusRef.current?.focus()
    }
  }, [isOpen])

  if (!isOpen) return null

  /** Tab 焦点陷阱圈在子窗口内（stopPropagation：面板层陷阱不再接手）。 */
  const handleTrapKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key !== 'Tab') return
    const dialog = dialogRef.current
    if (dialog === null) return
    const focusables = dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
    <div className={css.modalOverlay} onClick={onClose}>
      <div
        ref={dialogRef}
        className={css.modal}
        role="dialog"
        aria-modal="true"
        aria-label={t('scanTitle')}
        onKeyDown={handleTrapKeyDown}
        onClick={(event) => event.stopPropagation()}
      >
        <header className={css.modalHeader}>
          <div className={css.modalBrand}>
            <div className={css.modalIcon}>
              <ScanSearchIcon size={16} />
            </div>
            <div>
              <h3 className={css.modalTitle}>{t('scanTitle')}</h3>
              <p className={css.modalSubtitle}>{t('scanSubtitle')}</p>
            </div>
          </div>
          <button type="button" className={css.modalClose} onClick={onClose} title={t('close')}>
            <XIcon size={16} />
          </button>
        </header>

        <div className={css.scanBody}>
          {candidates.length === 0 ? (
            <p className={css.scanEmpty}>{t('scanEmpty')}</p>
          ) : (
            <ul className={css.scanList}>
              {candidates.map((candidate) => (
                <li key={candidate.id ?? candidate.label} className={css.scanRow}>
                  <span className={css.scanLabel} title={candidate.label}>{candidate.label}</span>
                  {candidate.id !== undefined && (
                    <span className={css.scanKind} title={candidate.id}>{candidate.id}</span>
                  )}
                  <button type="button" className={css.scanAddBtn} onClick={() => onAdopt(candidate)}>
                    <PlusIcon size={12} />
                    <span>{t('scanAdopt')}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className={css.scanFooter}>
          <button type="button" className={css.btnGhost} onClick={onRescan}>{t('scanRescan')}</button>
          <button type="button" className={css.btnPrimary} onClick={onClose}>{t('close')}</button>
        </footer>
      </div>
    </div>
  )
}
