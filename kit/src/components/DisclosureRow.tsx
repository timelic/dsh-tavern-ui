import type { ReactNode } from 'react'
import { useId } from 'react'
import { Icon } from './Icon'
import { Text } from './Text'
import { Inline, Stack } from './Layout'
import s from './DisclosureRow.module.css'

export type DisclosureRowProps = {
  label: string
  preview?: string
  open: boolean
  onToggle: () => void
  action?: ReactNode
  children: ReactNode
}

/** Compact, controlled row for fields with a one-line preview and a separate edit action. */
export function DisclosureRow({ label, preview, open, onToggle, action, children }: DisclosureRowProps) {
  const id = useId()
  return <Stack gap={4} data-disclosure="">
    <Inline gap={4} wrap={false}>
      <button className={s.trigger} type="button" aria-expanded={open} aria-controls={open ? id : undefined} onClick={onToggle}>
        <Icon name={open ? 'down' : 'right'} size={12} />
        <Text variant="secondaryStrong">{label}</Text>
        {!open && <Text variant="secondary" tone="secondary" truncate>{preview}</Text>}
      </button>
      {action}
    </Inline>
    {open && <Stack id={id} padding={8}>{children}</Stack>}
  </Stack>
}
