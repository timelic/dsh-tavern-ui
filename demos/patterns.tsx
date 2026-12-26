import { useRef, useState, type ReactNode } from 'react'
import {
  Alert,
  Button,
  Dialog,
  EmptyState,
  Inline,
  Input,
  ListItem,
  SearchInput,
  Section,
  SettingRow,
  Stack,
  Switch,
  Textarea,
} from '@dsh-tavern/ui'
import { people } from './fixtures'

export function Field({
  label,
  value,
  save,
  lines = false,
}: {
  label: string
  value: string
  save: (s: string) => void
  lines?: boolean
}) {
  const [draft, set] = useState(value)
  const cancel = useRef(false)
  const props = {
    'aria-label': label,
    value: draft,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(e.target.value),
    onBlur: () => {
      if (!cancel.current && draft !== value) save(draft)
      cancel.current = false
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return
      if (e.key === 'Escape') {
        cancel.current = true
        set(value)
        e.stopPropagation()
      } else if (e.key !== 'Enter' || (lines && !e.metaKey && !e.ctrlKey)) return
      e.preventDefault()
      e.currentTarget.blur()
    },
  }
  return lines ? <Textarea autoSize {...props} /> : <Input {...props} />
}
export function Confirmation({
  label,
  message,
  danger = false,
  onAccept,
}: {
  label: string
  message: string
  danger?: boolean
  onAccept: () => void
}) {
  const [open, set] = useState(false)
  return (
    <>
      <Button variant="outline" size="sm" danger={danger} onClick={() => set(true)}>
        {label}
      </Button>
      <Dialog
        title={label}
        closeLabel="关闭"
        open={open}
        onClose={() => set(false)}
        footer={
          <Inline>
            <Button onClick={() => set(false)}>取消</Button>
            <Button
              variant={danger ? 'outline' : 'primary'}
              danger={danger}
              onClick={() => {
                set(false)
                onAccept()
              }}
            >
              确认
            </Button>
          </Inline>
        }
      >
        {message}
      </Dialog>
    </>
  )
}
export function Toolbar({
  label,
  value,
  onChange,
  children,
}: {
  label: string
  value: string
  onChange: (text: string) => void
  children?: ReactNode
}) {
  return (
    <Inline>
      <div className="grow">
        <SearchInput label={label} value={value} onChange={(e) => onChange(e.target.value)} />
      </div>

      {children}
    </Inline>
  )
}
export function Features() {
  const [settings, set] = useState<Record<string, boolean>>({})
  return (
    <Section title="功能开关" variant="settings">
      {['前台生成候选项', '后台任务附加预设', '联网搜索'].map((label) => (
        <SettingRow key={label} title={label}>
          <Switch
            label={label}
            checked={!!settings[label]}
            onChange={(on) => set({ ...settings, [label]: on })}
          />
        </SettingRow>
      ))}
    </Section>
  )
}
export function Filter() {
  const [q, set] = useState(''),
    [selected, pick] = useState('')
  const results = people.filter((n) => n.includes(q))
  return (
    <Stack>
      <Toolbar label="搜索人物卡" value={q} onChange={set} />
      {results.map((n) => (
        <ListItem key={n} title={n} aria-pressed={n === selected} onClick={() => pick(n)} />
      ))}
      {!results.length && <EmptyState title="没有匹配的人物卡" />}
    </Stack>
  )
}
export function Feedback() {
  const [status, set] = useState('待保存'),
    [fail, toggle] = useState(true)
  const busy = status === '保存中'
  return (
    <Stack>
      <SettingRow title="模拟写入失败">
        <Switch label="模拟写入失败" disabled={busy} checked={fail} onChange={toggle} />
      </SettingRow>
      <Alert tone={status.includes('失败') ? 'error' : 'info'}>{status}</Alert>
      <Button
        variant="primary"
        loading={busy}
        onClick={() => {
          set('保存中')
          setTimeout(() => set(fail ? '保存失败，草稿仍在' : '已保存'), 500)
        }}
      >
        {status.includes('失败') ? '重试' : '保存'}
      </Button>
    </Stack>
  )
}

export function FilterPill({ active, ...props }: React.ComponentProps<typeof Button> & { active: boolean }) {
  return <Button pill size="sm" variant={active ? 'primary' : 'secondary'} aria-pressed={active} {...props} />
}
