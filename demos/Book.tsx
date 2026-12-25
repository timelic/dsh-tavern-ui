import React, { useMemo, useRef, useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  Dialog,
  Dropdown,
  EmptyState,
  Icon,
  IconButton,
  Inline,
  ListItem,
  PanelHeader,
  Pill,
  Section,
  SegmentedControl,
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

type InjectionMode = 'head' | 'tail'
type SortMode = '世界书内条目顺序' | '注入顺序' | '标题'

function hasDynamicTemplate(text: string) {
  return /\{\{.+?\}\}/.test(text)
}

function estimateTokens(text: string) {
  return Math.max(12, Math.round(text.length * 0.72))
}

function EntryEditor({
  entry,
  bookInjection,
  update,
  remove,
}: {
  entry: Entry
  bookInjection: InjectionMode
  update: (patch: Partial<Entry>) => void
  remove: () => void
}) {
  const [more, setMore] = useState(!!entry.secondary)
  const isMvuGroup = entry.group === 'mvu_update'
  const isDynamic = entry.state === '常驻' && !isMvuGroup && hasDynamicTemplate(entry.content)
  const effectiveInjection = isDynamic ? 'tail' : (entry.injection ?? 'follow')

  return (
    <div className="ex-editor-card">
      <Stack gap={14}>
        <Inline justify="space-between" gap={8}>
          <Stack gap={2}>
            <Text variant="heading">{entry.title || '未命名条目'}</Text>
            <Text variant="caption" tone="tertiary">
              失焦或 Ctrl / ⌘ + Enter 自动保存 · 约 {estimateTokens(entry.content)} tok
            </Text>
          </Stack>
          <Badge
            tone={
              isMvuGroup
                ? 'info'
                : entry.state === '禁用'
                  ? 'quiet'
                  : entry.state === '常驻'
                    ? 'info'
                    : 'success'
            }
          >
            {isMvuGroup ? '仅后台变量更新' : entry.state}
          </Badge>
        </Inline>

        <div className="ex-editor-rows">
          <SettingRow title="标题">
            <div style={{ width: 'min(100%, 190px)' }}>
              <Field label="标题" value={entry.title} save={(title) => update({ title })} />
            </div>
          </SettingRow>

          <SettingRow title="状态">
            <Select
              aria-label="状态"
              value={entry.state}
              options={isMvuGroup ? ['常驻', '禁用'] : [...states]}
              onChange={(state) => update({ state })}
            />
          </SettingRow>

          {entry.state === '常驻' && !isMvuGroup && (
            <SettingRow
              title="注入位置"
              description={
                isDynamic
                  ? '内容含变量、模板或随机，每轮会变化，仅支持注入尾部。'
                  : undefined
              }
              disabled={isDynamic}
            >
              <Select
                aria-label="条目注入位置"
                disabled={isDynamic}
                value={effectiveInjection}
                onChange={(v) => update({ injection: v as 'follow' | 'head' | 'tail' })}
                options={[
                  {
                    id: 'follow',
                    label: `跟随世界书（${bookInjection === 'head' ? '注入头部' : '注入尾部'}）`,
                  },
                  { id: 'head', label: '注入头部' },
                  { id: 'tail', label: '注入尾部' },
                ]}
              />
            </SettingRow>
          )}
        </div>

        {entry.state === '非常驻' && !isMvuGroup && (
          <Stack gap={8}>
            <Inline gap={6}>
              <Text variant="captionStrong" tone="secondary">
                触发词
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
                <button type="button" className="ex-dashed-chip" onClick={() => setMore(true)}>
                  ＋ 二级触发词
                </button>
              </div>
            )}
          </Stack>
        )}

        <Stack gap={6}>
          <Text variant="captionStrong" tone="secondary">
            内容
          </Text>
          <Field label="内容" value={entry.content} lines save={(content) => update({ content })} />
        </Stack>

        <div className="ex-editor-foot">
          <Text variant="caption" tone="tertiary">
            DSH 酒馆通过「注入头部 / 注入尾部」管理前缀缓存命中率
          </Text>
          <Confirmation
            label="删除条目"
            danger
            message={`从「灯塔小镇设定集」中删除「${entry.title}」？`}
            onAccept={remove}
          />
        </div>
      </Stack>
    </div>
  )
}

export function WorldBook() {
  const [items, setItems] = useState<Entry[]>(entries)
  const [selected, setSelected] = useState<number | null>(0)
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('全部')
  const [sortMode, setSortMode] = useState<SortMode>('注入顺序')
  const [globalEnabled, setGlobalEnabled] = useState(false)
  const [bookInjection, setBookInjection] = useState<InjectionMode>('head')
  const [bookNote, setBookNote] = useState('灯塔小镇公共世界观设定、地点与未署名信线索。')
  const [boundCards, setBoundCards] = useState<string[]>(['灯塔小镇 · 雨夜来信'])
  const [batchOpen, setBatchOpen] = useState(false)
  const [notice, setNotice] = useState({ seq: 0, text: '' })

  function notify(text: string) {
    setNotice((prev) => ({ seq: prev.seq + 1, text }))
  }

  const nextId = useRef(entries.length)

  const found = useMemo(() => {
    const query = q.trim()
    const filtered = items.filter(
      (e) =>
        (!query || [e.title, e.keys, e.secondary, e.content].some((t) => t.includes(query))) &&
        (filter === '全部' || (e.group !== 'mvu_update' && filter === e.state)),
    )
    if (sortMode === '标题') {
      return filtered.slice().sort((a, b) => a.title.localeCompare(b.title, 'zh'))
    }
    return filtered
  }, [items, q, filter, sortMode])

  const activeEntry = items.find((i) => i.id === selected) ?? null

  const constantEntries = items.filter((i) => i.state === '常驻' && i.group !== 'mvu_update')
  const headEntries = constantEntries.filter((e) => {
    if (hasDynamicTemplate(e.content)) return false
    return (e.injection ?? 'follow') === 'head' || ((e.injection ?? 'follow') === 'follow' && bookInjection === 'head')
  })
  const tailEntries = constantEntries.filter((e) => !headEntries.includes(e))

  function move(id: number, step: number) {
    const target = items.find((i) => i.id === id)
    if (!target) return
    const order = found.filter((e) => e.state === target.state && e.group === target.group)
    const dest = order[order.findIndex((e) => e.id === id) + step]
    if (!dest) return
    const copy = items.slice()
    const a = copy.findIndex((e) => e.id === id)
    const b = copy.indexOf(dest)
    ;[copy[a], copy[b]] = [copy[b], copy[a]]
    setItems(copy)
  }

  return (
    <Stack gap={16} className="ex-page">
      <PanelHeader
        title="灯塔小镇设定集"
        description={
          boundCards.length
            ? `已绑定 · ${boundCards.join('、')}`
            : '独立世界书 · 尚未绑定人物卡'
        }
        badge={<Badge tone="neutral">{items.length} 条</Badge>}
      >
        <Button variant="outline" size="sm" onClick={() => setBatchOpen(true)}>
          批量调整常驻 ({constantEntries.length})
        </Button>
        <Dropdown
          label="更多世界书操作"
          iconOnly
          variant="outline"
          size="sm"
          align="end"
          items={[
            { id: 'export', label: '导出 JSON' },
            { id: 'batch', label: '批量调整常驻排布' },
          ]}
          onSelect={(id) => {
            if (id === 'batch') setBatchOpen(true)
            else notify('预览模式不会写入本机文件')
          }}
        />
      </PanelHeader>

      {notice.text && (
        <Toast key={notice.seq} text={notice.text} tone="success" onDone={() => notify('')} />
      )}

      {/* Real DSH Tavern WorldBook Detail Settings Section */}
      <Section
        title="设置"
        badge={
          <Badge tone="neutral">
            {bookInjection === 'head' ? '注入头部' : '注入尾部'}
            {globalEnabled ? ' · 全局' : ''}
          </Badge>
        }
        variant="settings"
        collapsible
        defaultOpen={false}
      >
        <SettingRow title="全局生效" description="开启后将在所有游玩会话中自动挂载">
          <Switch label="全局生效" checked={globalEnabled} onChange={setGlobalEnabled} />
        </SettingRow>
        <SettingRow
          title="注入位置"
          description="注入头部利于复用前缀缓存；含变量条目将自动锁定在尾部"
        >
          <SegmentedControl
            label="默认注入位置"
            size="sm"
            value={bookInjection}
            onChange={(v) => {
              setBookInjection(v)
              notify(`默认注入位置已设为「${v === 'head' ? '注入头部' : '注入尾部'}」`)
            }}
            options={[
              { value: 'head', label: '注入头部' },
              { value: 'tail', label: '注入尾部' },
            ]}
          />
        </SettingRow>
        <SettingRow title="绑定人物卡">
          <Inline gap={6}>
            {boundCards.map((cardName) => (
              <Pill
                key={cardName}
                active
                aria-label={'解绑 ' + cardName}
                onClick={() => {
                  setBoundCards((prev) => prev.filter((c) => c !== cardName))
                  notify(`已解绑「${cardName}」`)
                }}
              >
                {cardName} ×
              </Pill>
            ))}
            {!boundCards.length && (
              <button
                type="button"
                className="ex-dashed-chip"
                onClick={() => {
                  setBoundCards(['灯塔小镇 · 雨夜来信'])
                  notify('已绑定「灯塔小镇 · 雨夜来信」')
                }}
              >
                ＋ 绑定人物卡
              </button>
            )}
          </Inline>
        </SettingRow>
        <SettingRow title="说明" layout="vertical">
          <Field
            label="世界书说明"
            value={bookNote}
            save={(next) => {
              setBookNote(next)
              notify('已保存世界书说明')
            }}
          />
        </SettingRow>
      </Section>

      {/* Entries Toolbar */}
      <Toolbar label="搜索标题、内容或触发词" value={q} onChange={setQ}>
        <Select
          variant="outline"
          size="sm"
          aria-label="筛选条目"
          value={filter}
          options={['全部', ...states]}
          onChange={setFilter}
        />
        <Dropdown
          label={sortMode}
          size="sm"
          align="end"
          items={(['世界书内条目顺序', '注入顺序', '标题'] as const).map((label) => ({
            id: label,
            label,
          }))}
          selectedId={sortMode}
          onSelect={(id) => setSortMode(id as SortMode)}
        />
        <IconButton
          variant="primary"
          size="sm"
          name="plus"
          label="新增条目"
          onClick={() => {
            const id = nextId.current++
            setItems([
              ...items,
              { id, title: '新条目', content: '', state: '非常驻', keys: '', secondary: '' },
            ])
            setSelected(id)
            setFilter('全部')
            setQ('')
            notify('已新增条目')
          }}
        />
      </Toolbar>

      <div className="ex-book-layout">
        {/* Left grouped list rail */}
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
                      setQ('')
                      setFilter('全部')
                    }}
                  >
                    重置筛选
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <Stack gap={12}>
              {states.map((state) => {
                const group = found.filter((i) => i.group !== 'mvu_update' && i.state === state)
                return group.length ? (
                  <Section
                    key={state}
                    title={state}
                    badge={<Badge tone="neutral">{group.length}</Badge>}
                    variant="settings"
                    collapsible
                    defaultOpen
                  >
                    {group.map((e) => {
                      const dynamic = state === '常驻' && hasDynamicTemplate(e.content)
                      return (
                        <ListItem
                          key={e.id}
                          compact
                          title={e.title || '未命名条目'}
                          description={
                            state === '常驻'
                              ? dynamic
                                ? '锁尾部 · 含变量模板'
                                : (e.injection ?? 'follow') === 'tail' ||
                                    ((e.injection ?? 'follow') === 'follow' && bookInjection === 'tail')
                                  ? '注入尾部'
                                  : '注入头部'
                              : e.keys || '未设置触发词'
                          }
                          selected={selected === e.id}
                          onClick={() => setSelected(e.id)}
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
                      )
                    })}
                  </Section>
                ) : null
              })}

              {found.some((i) => i.group === 'mvu_update') && (
                <Section
                  title="仅后台变量更新"
                  badge={
                    <Badge tone="neutral">
                      {found.filter((i) => i.group === 'mvu_update').length}
                    </Badge>
                  }
                  variant="settings"
                  collapsible
                  defaultOpen
                >
                  {found
                    .filter((i) => i.group === 'mvu_update')
                    .map((e) => (
                      <ListItem
                        key={e.id}
                        compact
                        title={e.title}
                        description="仅后台变量结算读取"
                        selected={selected === e.id}
                        onClick={() => setSelected(e.id)}
                      >
                        <Badge tone="info">后台</Badge>
                      </ListItem>
                    ))}
                </Section>
              )}
            </Stack>
          )}

          <Inline gap={4} className="ex-shortcut-hint">
            <ShortcutKeys keys={['Alt', '+', '↑']} /> / <ShortcutKeys keys={['Alt', '+', '↓']} />
            <Text variant="caption" tone="tertiary">
              聚焦条目可调整组内顺序
            </Text>
          </Inline>
        </Stack>

        {/* Right detail editor */}
        <div className="ex-book-detail">
          {activeEntry ? (
            <EntryEditor
              key={activeEntry.id}
              entry={activeEntry}
              bookInjection={bookInjection}
              update={(patch) => {
                setItems((prev) =>
                  prev.map((item) => (item.id === activeEntry.id ? { ...item, ...patch } : item)),
                )
                notify('已保存到本次预览')
              }}
              remove={() => {
                const rest = items.filter((item) => item.id !== activeEntry.id)
                setItems(rest)
                setSelected(rest[0]?.id ?? null)
                notify('条目已删除')
              }}
            />
          ) : (
            <EmptyState status="empty" title="选择一条世界书开始编辑" />
          )}
        </div>
      </div>

      {/* Real DSH Tavern Batch Constant Layout Modal */}
      <Dialog
        open={batchOpen}
        title="批量调整常驻排布"
        closeLabel="关闭"
        onClose={() => setBatchOpen(false)}
      >
        <Stack gap={12}>
          <Alert>
            注入头部的静态常驻条目可最大化复用前缀缓存；含变量模板的条目自动锁定在注入尾部。
          </Alert>
          <div className="ex-batch-grid">
            <Section
              title="注入头部"
              badge={<Badge tone="info">{headEntries.length} 条</Badge>}
              variant="settings"
            >
              {headEntries.length ? (
                headEntries.map((e) => (
                  <ListItem
                    key={e.id}
                    as="div"
                    compact
                    title={e.title}
                    description={`约 ${estimateTokens(e.content)} tok`}
                  >
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setItems((prev) =>
                          prev.map((x) => (x.id === e.id ? { ...x, injection: 'tail' } : x)),
                        )
                        notify(`已将「${e.title}」移至注入尾部`)
                      }}
                    >
                      移至尾部 →
                    </Button>
                  </ListItem>
                ))
              ) : (
                <div className="ex-dashed-row">
                  <Text variant="caption" tone="tertiary">
                    无头部常驻条目
                  </Text>
                </div>
              )}
            </Section>

            <Section
              title="注入尾部"
              badge={<Badge tone="neutral">{tailEntries.length} 条</Badge>}
              variant="settings"
            >
              {tailEntries.length ? (
                tailEntries.map((e) => {
                  const locked = hasDynamicTemplate(e.content)
                  return (
                    <ListItem
                      key={e.id}
                      as="div"
                      compact
                      title={e.title}
                      description={locked ? '锁尾部 · 含变量' : `约 ${estimateTokens(e.content)} tok`}
                    >
                      {locked ? (
                        <Badge tone="quiet">锁尾部</Badge>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setItems((prev) =>
                              prev.map((x) => (x.id === e.id ? { ...x, injection: 'head' } : x)),
                            )
                            notify(`已将「${e.title}」移至注入头部`)
                          }}
                        >
                          ← 移至头部
                        </Button>
                      )}
                    </ListItem>
                  )
                })
              ) : (
                <div className="ex-dashed-row">
                  <Text variant="caption" tone="tertiary">
                    无尾部常驻条目
                  </Text>
                </div>
              )}
            </Section>
          </div>
        </Stack>
      </Dialog>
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
