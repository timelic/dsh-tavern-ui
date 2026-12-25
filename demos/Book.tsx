import React, { useRef, useState } from 'react'
import {
  Badge,
  Button,
  EmptyState,
  IconButton,
  Inline,
  ListItem,
  PanelHeader,
  Pill,
  Section,
  Select,
  SettingRow,
  ShortcutKeys,
  Stack,
  Switch,
  Text,
  Toast,
} from '@dsh-tavern/ui'
import { entries, keywords, states, type Entry } from './fixtures'
import { Confirmation, Field, Toolbar } from './patterns'

function Editor({
  entry,
  update,
  remove,
}: {
  entry: Entry
  update: (patch: Partial<Entry>) => void
  remove: () => void
}) {
  const [more, set] = useState(!!entry.secondary)
  return (
    <div className="ex-editor-card">
      <Stack gap={14}>
        <Inline justify="space-between" gap={8}>
          <Stack gap={2}>
            <Text variant="heading">{entry.title || '未命名条目'}</Text>
            <Text variant="caption" tone="tertiary">
              失焦或 Ctrl / ⌘ + Enter 自动保存到当前预览
            </Text>
          </Stack>
          <Badge tone={entry.state === '禁用' ? 'quiet' : entry.state === '常驻' ? 'info' : 'success'}>
            {entry.state}
          </Badge>
        </Inline>

        <div className="ex-editor-rows">
          <SettingRow title="标题">
            <div style={{ width: 'min(100%, 152px)' }}>
              <Field label="标题" value={entry.title} save={(title) => update({ title })} />
            </div>
          </SettingRow>
          <SettingRow title="触发方式">
            <Select
              aria-label="状态"
              value={entry.state}
              options={states}
              onChange={(state) => update({ state })}
            />
          </SettingRow>
        </div>

        {entry.state !== '常驻' && (
          <Stack gap={8}>
            <Inline gap={6}>
              <Text variant="captionStrong" tone="secondary">
                主触发词
              </Text>
              {keywords(entry.keys).map((k) => (
                <Pill
                  key={k}
                  active
                  aria-label={'删除触发词 ' + k}
                  onClick={() =>
                    update({
                      keys: keywords(entry.keys)
                        .filter((x) => x !== k)
                        .join('、'),
                    })
                  }
                >
                  {k} ×
                </Pill>
              ))}
            </Inline>
            <Field
              key={entry.keys}
              label="触发词"
              value={entry.keys}
              save={(keys) => update({ keys: keywords(keys).join('、') })}
            />
            {more ? (
              <Stack gap={6}>
                <Text variant="caption" tone="tertiary">
                  二级触发词（需与主触发词同时命中）
                </Text>
                <Field
                  key={'secondary' + entry.secondary}
                  label="二级触发词"
                  value={entry.secondary}
                  save={(keys) => update({ secondary: keywords(keys).join('、') })}
                />
              </Stack>
            ) : (
              <div>
                <Button variant="ghost" size="sm" onClick={() => set(true)}>
                  ＋ 添加二级触发词
                </Button>
              </div>
            )}
          </Stack>
        )}

        <Stack gap={6}>
          <Text variant="captionStrong" tone="secondary">
            条目正文
          </Text>
          <Field label="内容" value={entry.content} lines save={(content) => update({ content })} />
        </Stack>

        <div className="ex-editor-foot">
          <Text variant="caption" tone="tertiary">
            支持中英文逗号分隔触发词 · Esc 撤销未提交更改
          </Text>
          <Confirmation
            label="删除条目"
            danger
            message={'从渡口手记中删除「' + entry.title + '」？'}
            onAccept={remove}
          />
        </div>
      </Stack>
    </div>
  )
}

export function WorldBook() {
  const [items, set] = useState(entries)
  const [selected, pick] = useState<number | null>(0)
  const [q, search] = useState('')
  const [filter, choose] = useState('全部')
  const [reverse, sort] = useState(false)
  const [global, enable] = useState(false)
  const [bound, bind] = useState(true)
  const [notice, setNotice] = useState({ seq: 0, text: '' })

  function notify(text: string) {
    setNotice((prev) => ({ seq: prev.seq + 1, text }))
  }

  const next = useRef(entries.length)
  const found = items.filter(
    (e) =>
      [e.title, e.keys, e.secondary, e.content].some((t) => t.includes(q.trim())) &&
      (filter === '全部' || filter === e.state),
  )
  if (reverse) found.reverse()

  const activeEntry = items.find((i) => i.id === selected) ?? null

  function move(id: number, step: number) {
    const order = found.filter((e) => e.state === items.find((i) => i.id === id)?.state)
    const dest = order[order.findIndex((e) => e.id === id) + step]
    if (!dest) return
    const copy = items.slice()
    const a = copy.findIndex((e) => e.id === id)
    const b = copy.indexOf(dest)
    ;[copy[a], copy[b]] = [copy[b], copy[a]]
    set(copy)
  }

  return (
    <Stack gap={16} className="ex-page">
      <PanelHeader
        title="渡口手记"
        description={bound ? '已绑定人物卡 · 林舟 · 夜航来信' : '世界书库 · 尚未绑定人物卡'}
        badge={<Badge tone="neutral">{items.length} 条</Badge>}
      >
        <Button variant="outline" size="sm" onClick={() => bind(!bound)}>
          {bound ? '解除绑定' : '绑定人物卡'}
        </Button>
        <Inline gap={6}>
          <Switch label="全局生效" checked={global} onChange={enable} />
          <Text variant="caption" tone="secondary">
            全局生效
          </Text>
        </Inline>
      </PanelHeader>

      {notice.text && <Toast key={notice.seq} text={notice.text} tone="success" onDone={() => notify('')} />}

      <Toolbar label="搜索条目或触发词" value={q} onChange={search}>
        <Select
          variant="outline"
          size="sm"
          aria-label="筛选条目"
          value={filter}
          options={['全部', ...states]}
          onChange={choose}
        />
        <Button variant="outline" size="sm" onClick={() => sort(!reverse)}>
          {reverse ? '倒序' : '正序'}
        </Button>
        <IconButton
          variant="primary"
          size="sm"
          name="plus"
          label="新增条目"
          onClick={() => {
            const id = next.current++
            set([...items, { id, title: '新条目', content: '', state: '非常驻', keys: '', secondary: '' }])
            pick(id)
            choose('全部')
            search('')
            notify('已新增条目')
          }}
        />
      </Toolbar>

      <div className="ex-book-layout">
        {/* Left list rail */}
        <Stack gap={12} className="ex-book-rail">
          {!found.length ? (
            <EmptyState
              status="empty"
              title={items.length ? '没有匹配的条目' : '暂无条目'}
              action={
                items.length ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      search('')
                      choose('全部')
                    }}
                  >
                    重置筛选
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <Stack gap={14}>
              {states.map((state) => {
                const group = found.filter((i) => i.state === state)
                return group.length ? (
                  <Section key={state} title={state + ' · ' + group.length} variant="settings">
                    {group.map((e) => (
                      <ListItem
                        key={e.id}
                        compact
                        title={e.title || '未命名条目'}
                        description={state === '常驻' ? e.content : e.keys}
                        selected={selected === e.id}
                        onClick={() => pick(e.id)}
                        onKeyDown={(event) => {
                          if (event.altKey && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
                            event.preventDefault()
                            move(e.id, event.key === 'ArrowUp' ? -1 : 1)
                          }
                        }}
                      >
                        <Badge tone={state === '禁用' ? 'quiet' : state === '常驻' ? 'info' : 'success'}>
                          {state}
                        </Badge>
                      </ListItem>
                    ))}
                  </Section>
                ) : null
              })}
            </Stack>
          )}

          <Inline gap={4} className="ex-shortcut-hint">
            <ShortcutKeys keys={['Alt', '+', '↑']} /> / <ShortcutKeys keys={['Alt', '+', '↓']} />
            <Text variant="caption" tone="tertiary">
              聚焦条目后可调整组内顺序
            </Text>
          </Inline>
        </Stack>

        {/* Right detail editor */}
        <div className="ex-book-detail">
          {activeEntry ? (
            <Editor
              key={activeEntry.id}
              entry={activeEntry}
              update={(patch) => {
                set((prev) => prev.map((item) => (item.id === activeEntry.id ? { ...item, ...patch } : item)))
                notify('已保存到本次预览')
              }}
              remove={() => {
                const rest = items.filter((item) => item.id !== activeEntry.id)
                set(rest)
                pick(rest[0]?.id ?? null)
                notify('条目已删除')
              }}
            />
          ) : (
            <EmptyState status="empty" title="选择一条世界书开始编辑" />
          )}
        </div>
      </div>
    </Stack>
  )
}

export default function Demo() {
  return (
    <div className="tavern-example">
      <div className="sheet">
        <WorldBook />
      </div>
    </div>
  )
}
