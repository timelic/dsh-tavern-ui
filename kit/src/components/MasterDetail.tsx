import { useId, type CSSProperties, type ReactNode } from 'react'
import { cls } from '../utils'
import s from './MasterDetail.module.css'

export type MasterDetailProps = {
  master: ReactNode
  detail?: ReactNode
  hasDetail?: boolean
  emptyDetail?: ReactNode
  masterWidth?: string
  minSplitWidth?: number
  className?: string
}
export function MasterDetail({
  master,
  detail,
  hasDetail = detail != null,
  emptyDetail,
  masterWidth = '280px',
  minSplitWidth = 680,
  className,
}: MasterDetailProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const threshold = Number.isFinite(minSplitWidth) ? Math.max(0, minSplitWidth) : 680
  const selector = `[data-master-detail="${id}"]`
  return (
    <div
      className={cls(s.container, className)}
      data-master-detail={id}
      style={{ '--dsh-ui-master-width': masterWidth } as CSSProperties}
    >
      <style>{`@container (min-width: ${threshold}px) { ${selector} > .${s.panes} { grid-template-columns: minmax(0, var(--dsh-ui-master-width)) minmax(0, 1fr); } ${selector} > .${s.panes} > .${s.master}, ${selector} > .${s.panes} > .${s.detail} { display: block; } }`}</style>
      <div className={s.panes} data-has-detail={hasDetail || undefined}>
        <div className={s.master}>{master}</div>
        <div className={s.detail}>{hasDetail ? detail : emptyDetail}</div>
      </div>
    </div>
  )
}
