import React from 'react'
import { useRef, useState } from 'react'
import {
  Toast,
  ShortcutKeys,
  Badge,
  Button,
  Divider,
  EmptyState,
  IconButton,
  Inline,
  ListItem,
  PanelHeader,
  Pill,
  Section,
  Select,
  SettingRow,
  Stack,
  Switch,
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
    <Stack gap={12} className="book-editor">
      <SettingRow title="标题">
        <div style={{ width: 180 }}>
          <Field label="标题" value={entry.title} save={(title) => update({ title })} />
        </div>
      </SettingRow>
      <SettingRow title="状态">
        <Select
          aria-label="状态"
          value={entry.state}
          options={states}
          onChange={(state) => update({ state })}
        />
      </SettingRow>
      {entry.state !== '常驻' && (
        <>
          <Inline gap={6}>
            <span className="field-label">触发词</span>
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
            <>
              <small className="field-hint">二级触发词</small>
              <Field
                key={'secondary' + entry.secondary}
                label="二级触发词"
                value={entry.secondary}
                save={(keys) => update({ secondary: keywords(keys).join('、') })}
              />
            </>
          ) : (
            <div>
              <Button variant="outline" size="sm" onClick={() => set(true)}>
                ＋ 二级触发词
              </Button>
            </div>
          )}
        </>
      )}
      <span className="field-label">内容</span>
      <Field label="内容" value={entry.content} lines save={(content) => update({ content })} />
      <small className="field-hint">触发词支持中英文逗号。正文失焦或 Ctrl / ⌘ + Enter 保存，Esc 取消编辑。</small>
      <div>
        <Confirmation
          label="删除条目"
          danger
          message={'从渡口手记中删除「' + entry.title + '」？'}
          onAccept={remove}
        />
      </div>
    </Stack>
  )
}
export function WorldBook() {
  const [items, set] = useState(entries),
    [selected, pick] = useState<number | null>(0)
  const [q, search] = useState(''),
    [filter, choose] = useState('全部'),
    [reverse, sort] = useState(false)
  const [global, enable] = useState(false),
    [bound, bind] = useState(false)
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
  function move(id: number, step: number) {
    const order = found.filter((e) => e.state === items.find((i) => i.id === id)?.state)
    const dest = order[order.findIndex((e) => e.id === id) + step]
    if (!dest) return
    const copy = items.slice(),
      a = copy.findIndex((e) => e.id === id),
      b = copy.indexOf(dest)
    ;[copy[a], copy[b]] = [copy[b], copy[a]]
    set(copy)
  }
  return (
    <Stack gap={16} className="drawer">
      <PanelHeader title="渡口手记" description="世界书库">
        <Switch label="全局生效" checked={global} onChange={enable} />
        全局生效
      </PanelHeader>
      <SettingRow title="人物卡" description={bound ? '林舟 · 夜航来信' : '尚未绑定'}>
        <Button variant="outline" size="sm" onClick={() => bind(!bound)}>
          {bound ? '解除绑定' : '绑定人物卡'}
        </Button>
      </SettingRow>
      <Divider />
      <Inline>
        <strong>条目</strong>
        <Badge>{found.length}</Badge>
        <Inline gap={4}>
          <ShortcutKeys keys={['Alt', '+', '↑']} /> / <ShortcutKeys keys={['Alt', '+', '↓']} />
          <small className="field-hint">调整组内顺序</small>
        </Inline>
      </Inline>
      <Toolbar label="搜索标题、内容或触发词" value={q} onChange={search}>
        <Select variant="outline" size="sm" aria-label="筛选条目" value={filter} options={['全部', ...states]} onChange={choose} />
        <Button variant="outline" size="sm" onClick={() => sort(!reverse)}>
          {reverse ? '倒序' : '正序'}
        </Button>
        <IconButton
          variant="outline"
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
      {notice.text && <Toast key={notice.seq} text={notice.text} tone="success" onDone={() => notify('')} />}
      {!found.length && (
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
      )}
      {states.map((state) => {
        const group = found.filter((i) => i.state === state)
        return group.length ? (
          <Section key={state} title={state + ' · ' + group.length}>
            {group.map((e) => (
              <div key={e.id}>
                <ListItem
                  title={e.title || '未命名条目'}
                  description={state === '常驻' ? e.content : e.keys}
                  aria-expanded={selected === e.id}
                  onClick={() => pick(selected === e.id ? null : e.id)}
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
                {selected === e.id && (
                  <Editor
                    entry={e}
                    update={(patch) => {
                      set((prev) => prev.map((item) => (item.id === e.id ? { ...item, ...patch } : item)))
                      notify('已保存到本次预览')
                    }}
                    remove={() => {
                      set((prev) => prev.filter((item) => item.id !== e.id))
                      pick(null)
                      notify('条目已删除')
                    }}
                  />
                )}
              </div>
            ))}
          </Section>
        ) : null
      })}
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
