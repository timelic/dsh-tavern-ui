import type { ReactNode } from 'react'
import { Button, IconButton } from './Button'
import { cls } from '../utils'
import s from './SelectionBar.module.css'

export type SelectionBarProps = {
  /** 当前已选条目数。 */
  count: number
  /** 总条目数（可选，传入时可配合 `onToggleAll` 显示全选切换）。 */
  total?: number
  /** 自定义左侧计数文案，缺省时显示「已选 N 项」。 */
  label?: ReactNode
  /** 当前是否已全选。 */
  allSelected?: boolean
  /** 全选 / 取消全选回调。 */
  onToggleAll?: () => void
  /** 全选按钮文案，默认「全选」/「取消全选」。 */
  toggleAllLabel?: string
  /** 退出批量选择或清空选择回调。 */
  onClear?: () => void
  /** 退出按钮无障碍名称，默认「退出批量选择」。 */
  clearLabel?: string
  /** 右侧批量操作按钮区（推荐使用 `Button size="sm"`）。 */
  children?: ReactNode
  className?: string
}

/**
 * 统一批量选择状态栏：左侧显示已选计数与可选全选切换，右侧放置批量操作按钮与退出按钮。
 * 轻量平铺在工具栏下方或画布上，避免套用厚重卡片边框。
 */
export function SelectionBar({
  count,
  total,
  label,
  allSelected,
  onToggleAll,
  toggleAllLabel,
  onClear,
  clearLabel = '退出批量选择',
  children,
  className,
}: SelectionBarProps) {
  const resolvedAll = allSelected ?? (total != null && total > 0 && count >= total)
  const resolvedLabel =
    label ?? (total != null ? `已选 ${count} / ${total} 项` : `已选 ${count} 项`)
  const resolvedToggleLabel = toggleAllLabel ?? (resolvedAll ? '取消全选' : '全选')

  return (
    <div className={cls(s.bar, className)} role="region" aria-label={clearLabel}>
      <div className={s.summary}>
        <span className={s.count}>{resolvedLabel}</span>
        {onToggleAll && (
          <Button variant="ghost" size="sm" onClick={onToggleAll}>
            {resolvedToggleLabel}
          </Button>
        )}
      </div>
      <div className={s.actions}>
        {children}
        {onClear && (
          <IconButton name="close" label={clearLabel} variant="ghost" size="sm" onClick={onClear} />
        )}
      </div>
    </div>
  )
}
