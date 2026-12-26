import type { ReactNode } from 'react'
import { Icon } from './Icon'
import s from './MediaSummary.module.css'

export type MediaSummaryProps = {
  label: string
  src?: string
  previewLabel: string
  onPreview?: () => void
  coverAction?: ReactNode
  children: ReactNode
  action?: ReactNode
}

/** A portrait cover with independent preview, corner action and responsive primary action. */
export function MediaSummary({ label, src, previewLabel, onPreview, coverAction, children, action }: MediaSummaryProps) {
  return <section aria-label={label} className={s.container}>
    <div className={s.layout}>
      <div className={s.cover}>
        {src ? <button type="button" className={s.preview} aria-label={previewLabel} onClick={onPreview}>
          <img key={src} src={src} alt="" decoding="async" />
        </button> : <Icon name="user" size={36} />}
        {coverAction && <div className={s.corner}>{coverAction}</div>}
      </div>
      <div className={s.copy}>{children}</div>
      {action && <div className={s.action}>{action}</div>}
    </div>
  </section>
}
