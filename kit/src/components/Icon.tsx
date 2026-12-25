import {
  IconSearchOutlineRegular,
  IconPlusOutlineRegular,
  IconCheckOutlineRegular,
  IconCloseOutlineRegular,
  IconSettingsOutlineRegular,
  IconChevronDownOutlineRegular,
  IconEditOutlineRegular,
  IconCopyOutlineRegular,
  IconRefreshOutlineRegular,
  IconTrashOutlineRegular,
  IconWarningOutlineRegular,
  IconSparkleRegular,
  IconDeliverDocRegular,
  IconUploadOutlineRegular,
} from '@seekbuddy/dsh-ui/icons'
import { cls } from '../utils'
import s from '../Tavern.module.css'

const icons = {
  search: IconSearchOutlineRegular,
  plus: IconPlusOutlineRegular,
  check: IconCheckOutlineRegular,
  close: IconCloseOutlineRegular,
  settings: IconSettingsOutlineRegular,
  down: IconChevronDownOutlineRegular,
  edit: IconEditOutlineRegular,
  copy: IconCopyOutlineRegular,
  refresh: IconRefreshOutlineRegular,
  trash: IconTrashOutlineRegular,
  warning: IconWarningOutlineRegular,
  sparkle: IconSparkleRegular,
  book: IconDeliverDocRegular,
  upload: IconUploadOutlineRegular,
}

export type IconName = keyof typeof icons
export const iconNames = Object.keys(icons) as IconName[]

export function Icon({
  name,
  size = 16,
  label,
  className,
}: {
  name: IconName
  size?: number
  label?: string
  className?: string
}) {
  const Glyph = icons[name]
  return (
    <span
      className={cls(s.icon, className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label}
    >
      <Glyph size={size} />
    </span>
  )
}
