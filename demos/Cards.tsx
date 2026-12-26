import { FilterPill as Pill } from './patterns'
import React, { useMemo, useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  Dialog,
  Divider,
  Dropdown,
  EmptyState,
  Grid,
  Icon,
  IconButton,
  Inline,
  Input,
  ListItem,
  PanelHeader,
  Popover,
  Section,
  Segmented,
  Select,
  SettingRow,
  Stack,
  Text,
  TavernUIProvider,
  useToast,
  writeClipboard,
} from '@dsh-tavern/ui'
import Scene from './Scene'
import { tavernCards, type TavernCard } from './fixtures'
import { Field, Toolbar } from './patterns'

type FilterLogic = 'or' | 'and' | 'not'
type SortKey = '自动' | '最近游玩' | '名字' | '导入时间'

function flip(list: string[], item: string) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
}

function CardDetail({
  card,
  onBack,
  onChange,
  onNotify,
  onPlay,
}: {
  card: TavernCard
  onBack: () => void
  onChange: (patch: Partial<TavernCard>) => void
  onNotify: (text: string) => void
  onPlay: () => void
}) {
  const [showPostHistory, setShowPostHistory] = useState(!!card.postHistory)

  return (
    <Stack gap={16} className="ex-page">
      <PanelHeader
        title={card.name}
        leading={<IconButton variant="ghost" size="sm" name="left" label="返回人物卡库" onClick={onBack} />}
        description={
          <span>
            {card.worldbooks.length} 本世界书 · {card.assetPacks} 个素材包 · {card.greetings.length} 个开场白
          </span>
        }
      >
        <Button variant="primary" size="sm" icon={<Icon name="play" size={14} />} onClick={onPlay}>
          开始游玩
        </Button>
        <Dropdown
          label="更多操作"
          iconOnly
          variant="outline"
          size="sm"
          align="end"
          items={[
            { id: 'export', label: '导出 DSH 人物卡' },
            { id: 'star', label: card.starred ? '取消收藏' : '收藏' },
            { id: 'copy', label: '复制名称', icon: <Icon name="copy" size={14} /> },
          ]}
          onSelect={async (id) => {
            if (id === 'star') {
              onChange({ starred: !card.starred })
              onNotify(card.starred ? '已取消收藏' : '已加入收藏')
            } else if (id === 'copy') {
              onNotify((await writeClipboard(card.name)) ? '已复制卡片名' : '请手动复制卡片名')
            } else {
              onNotify('预览模式不会写入本机文件')
            }
          }}
        />
      </PanelHeader>

      <div className="ex-card-hero">
        <div className="ex-card-hero-thumb">
          <Scene index={card.scene} />
        </div>
        <Stack gap={8} style={{ flex: 1, minWidth: 0 }}>
          <Inline gap={8}>
            {card.tags.length ? (
              card.tags.map((tag) => (
                <Badge key={tag} tone={tag === 'MVU' ? 'accent' : 'neutral'}>
                  # {tag}
                </Badge>
              ))
            ) : (
              <Text variant="caption" tone="tertiary">
                未打标签
              </Text>
            )}
          </Inline>
          <Text variant="secondary" tone="secondary">
            {card.description}
          </Text>
          <Text variant="caption" tone="tertiary">
            字段失焦自动保存 · 无需点击保存按钮
          </Text>
        </Stack>
      </div>

      <Section title="基本信息" variant="settings" collapsible defaultOpen>
        <SettingRow title="角色描述" layout="vertical">
          <Field
            key={card.id + '-desc'}
            label="角色描述"
            value={card.description}
            lines
            save={(description) => {
              onChange({ description })
              onNotify('已保存角色描述')
            }}
          />
        </SettingRow>
        <SettingRow title="性格" layout="vertical">
          <Field
            key={card.id + '-pers'}
            label="性格"
            value={card.personality}
            lines
            save={(personality) => {
              onChange({ personality })
              onNotify('已保存性格设定')
            }}
          />
        </SettingRow>
        <SettingRow title="场景设定" layout="vertical">
          <Field
            key={card.id + '-scen'}
            label="场景设定"
            value={card.scenario}
            lines
            save={(scenario) => {
              onChange({ scenario })
              onNotify('已保存场景设定')
            }}
          />
        </SettingRow>
        <SettingRow title="剧本">
          <Select
            aria-label="绑定剧本"
            value={card.script}
            onChange={(script) => {
              onChange({ script })
              onNotify('已更新剧本绑定')
            }}
            options={['未绑定', '雨夜来信 · 三幕剧本大纲', '旧城雾夜调查线']}
          />
        </SettingRow>
        <SettingRow title="文风参考">
          <Select
            aria-label="文风参考"
            value={card.styleRef}
            onChange={(styleRef) => {
              onChange({ styleRef })
              onNotify('已更新文风参考')
            }}
            options={['无参考', '沿用全局默认', '海边慢叙事样文']}
          />
        </SettingRow>
        {showPostHistory ? (
          <SettingRow title="历史后指令" layout="vertical">
            <Field
              key={card.id + '-post'}
              label="历史后指令"
              value={card.postHistory}
              lines
              save={(postHistory) => {
                onChange({ postHistory })
                onNotify('已保存历史后指令')
              }}
            />
          </SettingRow>
        ) : (
          <div className="ex-dashed-row">
            <button type="button" className="ex-dashed-chip" onClick={() => setShowPostHistory(true)}>
              ＋ 历史后指令
            </button>
          </div>
        )}
      </Section>

      <Section
        title="世界书"
        badge={<Badge tone="neutral">{card.worldbooks.length}</Badge>}
        variant="settings"
        collapsible
        defaultOpen
      >
        {card.worldbooks.length ? (
          card.worldbooks.map((wb) => (
            <ListItem
              key={wb.id}
              as="div"
              compact
              title={wb.title}
              description={wb.primary ? '主书 · 随人物卡导出与默认召回' : '附加世界书'}
              onClick={() => onNotify(`已定位世界书「${wb.title}」`)}
            >
              {wb.primary && <Badge tone="accent">主书</Badge>}
              <IconButton
                variant="ghost"
                size="sm"
                name="close"
                label={'解绑 ' + wb.title}
                onClick={() => {
                  onChange({ worldbooks: card.worldbooks.filter((item) => item.id !== wb.id) })
                  onNotify(`已解绑「${wb.title}」`)
                }}
              />
            </ListItem>
          ))
        ) : (
          <div className="ex-dashed-row">
            <Text variant="caption" tone="tertiary">
              尚未绑定世界书
            </Text>
          </div>
        )}
        <div className="ex-dashed-row">
          <button
            type="button"
            className="ex-dashed-chip"
            onClick={() => {
              if (card.worldbooks.some((w) => w.id === 'wb-extra')) return
              onChange({
                worldbooks: [
                  ...card.worldbooks,
                  { id: 'wb-extra', title: '海边潮汐与天气词典', primary: card.worldbooks.length === 0 },
                ],
              })
              onNotify('已绑定世界书「海边潮汐与天气词典」')
            }}
          >
            ＋ 绑定世界书
          </button>
        </div>
      </Section>

      <Section
        title="开场白"
        badge={<Badge tone="neutral">{card.greetings.length}</Badge>}
        variant="settings"
        collapsible
        defaultOpen={false}
      >
        {card.greetings.map((text, idx) => (
          <SettingRow key={idx} title={idx === 0 ? '开场白' : `备选 ${idx}`} layout="vertical">
            <Text variant="secondary" tone="secondary">
              {text}
            </Text>
          </SettingRow>
        ))}
      </Section>
    </Stack>
  )
}

export function CardLibrary() {
  const [items, setItems] = useState<TavernCard[]>(tavernCards)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [order, setOrder] = useState<SortKey>('自动')
  const [desc, setDesc] = useState(false)
  const [onlyStarred, setOnlyStarred] = useState(false)
  const [onlyUntagged, setOnlyUntagged] = useState(false)
  const [tags, setTags] = useState<string[]>([])
  const [logic, setLogic] = useState<FilterLogic>('or')
  const [multi, setMulti] = useState(false)
  const [picked, setPicked] = useState<string[]>([])
  const [cols, setCols] = useState(4)
  const [urlImportOpen, setUrlImportOpen] = useState(false)
  const [importUrl, setImportUrl] = useState('')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteChatsToo, setDeleteChatsToo] = useState(false)
  const [playCard, setPlayCard] = useState<TavernCard | null>(null)
  const { show } = useToast()

  function notify(text: string) {
    show({ title: text, tone: 'success' })
  }

  const allTags = useMemo(() => [...new Set(items.flatMap((c) => c.tags))], [items])

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = items.filter((c) => {
      if (q && !c.name.toLowerCase().includes(q) && !c.tags.some((t) => t.toLowerCase().includes(q))) {
        return false
      }
      const conditions: boolean[] = []
      if (onlyStarred) conditions.push(!!c.starred)
      if (onlyUntagged) conditions.push(c.tags.length === 0)
      for (const tag of tags) conditions.push(c.tags.includes(tag))
      if (!conditions.length) return true
      if (logic === 'and') return conditions.every(Boolean)
      if (logic === 'not') return conditions.every((v) => !v)
      return conditions.some(Boolean)
    })

    const sorted = filtered.slice()
    if (order === '最近游玩') sorted.sort((a, b) => b.lastPlayed - a.lastPlayed)
    else if (order === '名字') sorted.sort((a, b) => a.name.localeCompare(b.name, 'zh'))
    else if (order === '导入时间') sorted.sort((a, b) => b.importedAt - a.importedAt)
    if (desc) sorted.reverse()
    return sorted
  }, [items, query, onlyStarred, onlyUntagged, tags, logic, order, desc])

  const allVisiblePicked = list.length > 0 && list.every((card) => picked.includes(card.id))
  const activeFilterCount = (onlyStarred ? 1 : 0) + (onlyUntagged ? 1 : 0) + tags.length
  const activeCard = items.find((c) => c.id === activeId) ?? null

  function resetFilters() {
    setOnlyStarred(false)
    setOnlyUntagged(false)
    setTags([])
    setLogic('or')
    setQuery('')
  }

  function toggleStar(id: string) {
    setItems((prev) => prev.map((c) => (c.id === id ? { ...c, starred: !c.starred } : c)))
  }

  if (activeCard) {
    return (
      <>
        <CardDetail
          card={activeCard}
          onBack={() => setActiveId(null)}
          onChange={(patch) =>
            setItems((prev) => prev.map((c) => (c.id === activeCard.id ? { ...c, ...patch } : c)))
          }
          onNotify={notify}
          onPlay={() => setPlayCard(activeCard)}
        />
        <Dialog
          open={!!playCard}
          title={playCard ? `开始游玩 · ${playCard.name}` : ''}
          closeLabel="关闭"
          onClose={() => setPlayCard(null)}
        >
          已准备以「{playCard?.name}」新开游玩会话。当前为文档预览，不会创建真实存档。
        </Dialog>
      </>
    )
  }

  return (
    <Stack gap={16} className="ex-page">
      <PanelHeader title="人物卡库" badge={<Badge tone="neutral">{list.length} 张</Badge>}>
        <Dropdown
          label="导入"
          variant="primary"
          size="sm"
          icon={<Icon name="download" size={14} />}
          align="end"
          items={[
            { id: 'file', label: '选择本地文件…' },
            { id: 'url', label: '从网址导入…' },
          ]}
          onSelect={(id) => {
            if (id === 'url') setUrlImportOpen(true)
            else notify('支持导入 .png / .json / .dshcard（预览不读取本机文件）')
          }}
        />
      </PanelHeader>

      {urlImportOpen && (
        <div className="ex-inline-import">
          <div style={{ flex: 1, minWidth: 160 }}>
            <Input
              aria-label="粘贴卡片网址"
              placeholder="粘贴卡片网址（支持直链或分享页）"
              value={importUrl}
              onChange={(e) => setImportUrl(e.target.value)}
            />
          </div>
          <Button
            variant="primary"
            size="sm"
            disabled={!importUrl.trim()}
            onClick={() => {
              notify(`已解析卡片链接（预览不发起外网请求）`)
              setImportUrl('')
              setUrlImportOpen(false)
            }}
          >
            导入
          </Button>
          <IconButton
            variant="ghost"
            size="sm"
            name="close"
            label="收起网址导入"
            onClick={() => setUrlImportOpen(false)}
          />
        </div>
      )}

      <Toolbar label="搜索人物卡" value={query} onChange={setQuery}>
        <div className="columns stepper-pill" role="group" aria-label="每行张数">
          <button
            type="button"
            className="stepper-btn"
            disabled={cols <= 2}
            aria-label="每行少一张"
            onClick={() => setCols(cols - 1)}
          >
            −
          </button>
          <span className="col-count">{cols}</span>
          <button
            type="button"
            className="stepper-btn"
            disabled={cols >= 6}
            aria-label="每行多一张"
            onClick={() => setCols(cols + 1)}
          >
            +
          </button>
        </div>

        <Popover
          label={'筛选' + (activeFilterCount ? ` · ${activeFilterCount}` : '')}
          title="筛选条件"
          description={
            logic === 'or'
              ? '满足任一条件（或）'
              : logic === 'and'
                ? '满足全部条件（且）'
                : '不满足所选条件（非）'
          }
          size="sm"
          align="end"
          footer={
            activeFilterCount || logic !== 'or' ? (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                清空筛选
              </Button>
            ) : undefined
          }
        >
          <Stack gap={12} style={{ minWidth: 210 }}>
            <Segmented
              aria-label="筛选逻辑"
              size="sm"
              value={logic}
              onChange={(value) => setLogic(value as FilterLogic)}
              options={[
                { value: 'or', label: '或' },
                { value: 'and', label: '且' },
                { value: 'not', label: '非' },
              ]}
            />
            <Stack gap={8}>
              <Checkbox label="★ 收藏" checked={onlyStarred} onChange={setOnlyStarred} />
              <Checkbox label="未打标签" checked={onlyUntagged} onChange={setOnlyUntagged} />
            </Stack>
            <Divider />
            <div className="ex-filter-grid">
              {allTags.map((tag) => (
                <Checkbox
                  key={tag}
                  label={tag}
                  checked={tags.includes(tag)}
                  onChange={() => setTags(flip(tags, tag))}
                />
              ))}
            </div>
          </Stack>
        </Popover>

        <Dropdown
          label={`${order}${desc ? ' ↓' : ''}`}
          size="sm"
          align="end"
          items={(['自动', '最近游玩', '名字', '导入时间'] as const).map((label) => ({
            id: label,
            label: label === order ? `${label}（${desc ? '倒序' : '正序'}）` : label,
          }))}
          selectedId={order}
          onSelect={(id) => {
            const next = id as SortKey
            if (next === order) setDesc((d) => !d)
            else {
              setOrder(next)
              setDesc(false)
            }
          }}
        />

        <Button
          size="sm"
          variant={multi ? 'primary' : 'outline'}
          icon={<Icon name="checklist" size={14} />}
          onClick={() => {
            setMulti(!multi)
            setPicked([])
          }}
        >
          {multi ? '退出多选' : '多选'}
        </Button>
      </Toolbar>

      {/* Real DSH Tavern quick filter pill rail */}
      <Inline gap={8} className="ex-pill-rail">
        <Pill active={!activeFilterCount} onClick={resetFilters}>
          全部
        </Pill>
        <Pill active={onlyStarred} onClick={() => setOnlyStarred((v) => !v)}>
          {logic === 'not' && onlyStarred ? '排除 ★ 收藏' : '★ 收藏'}
        </Pill>
        {allTags.map((tag) => {
          const active = tags.includes(tag)
          return (
            <Pill key={tag} active={active} onClick={() => setTags(flip(tags, tag))}>
              {logic === 'not' && active ? `排除 ${tag}` : tag}
            </Pill>
          )
        })}
        <Pill active={onlyUntagged} onClick={() => setOnlyUntagged((v) => !v)}>
          未打标签
        </Pill>
      </Inline>

      {multi && (
        <div className="ex-bulk-bar">
          <Text variant="secondaryStrong" tabular>
            {picked.length ? `已选 ${picked.length} 张` : '点卡片选择'}
          </Text>
          <Inline gap={8}>
            <Button
              variant="outline"
              size="sm"
              disabled={!list.length}
              onClick={() => {
                const visible = list.map((card) => card.id)
                setPicked(
                  allVisiblePicked
                    ? picked.filter((id) => !visible.includes(id))
                    : [...new Set([...picked, ...visible])],
                )
              }}
            >
              {allVisiblePicked ? '取消全选' : '全选'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!picked.length}
              onClick={() => {
                setItems((prev) => prev.map((c) => (picked.includes(c.id) ? { ...c, starred: true } : c)))
                notify(`已收藏 ${picked.length} 张人物卡`)
              }}
            >
              收藏
            </Button>
            <Button
              variant="outline"
              size="sm"
              danger
              disabled={!picked.length}
              onClick={() => {
                setDeleteChatsToo(false)
                setDeleteDialogOpen(true)
              }}
            >
              删除
            </Button>
          </Inline>
        </div>
      )}

      {!list.length ? (
        <EmptyState
          title="没有匹配的人物卡"

          action={
            <Button variant="outline" onClick={resetFilters}>
              重置筛选
            </Button>
          }
        />
      ) : (
        <Grid
          style={
            {
              '--columns': cols,
              gridTemplateColumns: 'repeat(var(--count,var(--columns)), minmax(0,1fr))',
            } as React.CSSProperties
          }
          className="cards"
        >
          {list.map((card) => {
            const starred = !!card.starred
            const chosen = picked.includes(card.id)
            return (
              <Card
                role="article"
                padding="none"
                key={card.id}
                className={'ex-card' + (chosen ? ' chosen' : '')}
              >
                <div className="ex-card-media">
                  <button
                    type="button"
                    className="cover ex-card-cover"
                    aria-label={card.name}
                    aria-pressed={multi ? chosen : undefined}
                    onClick={() => (multi ? setPicked(flip(picked, card.id)) : setActiveId(card.id))}
                  >
                    <span className="poster ex-poster" aria-hidden>
                      <Scene index={card.scene} />
                    </span>
                    <span className="ex-card-copy">
                      <span className="ex-card-title">{card.name}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="ex-star-overlay"
                    aria-label={'收藏 ' + card.name}
                    aria-pressed={starred}
                    onClick={() => toggleStar(card.id)}
                  >
                    {starred ? '★' : '☆'}
                  </button>
                </div>
                <div className="ex-card-foot">
                  <span className="ex-card-tags">
                    {card.tags.length ? card.tags.join(' · ') : '未打标签'}
                  </span>
                  <Dropdown
                    label={'更多操作 ' + card.name}
                    iconOnly
                    variant="ghost"
                    size="sm"
                    align="end"
                    items={[
                      { id: 'open', label: '打开详情' },
                      { id: 'play', label: '开始游玩' },
                      { id: 'star', label: starred ? '取消收藏' : '收藏' },
                      { id: 'copy', label: '复制名称', icon: <Icon name="copy" size={14} /> },
                      { type: 'separator', id: 'sep' },
                      { id: 'delete', label: '删除', danger: true },
                    ]}
                    onSelect={async (id) => {
                      if (id === 'open') setActiveId(card.id)
                      else if (id === 'play') setPlayCard(card)
                      else if (id === 'star') toggleStar(card.id)
                      else if (id === 'copy')
                        notify((await writeClipboard(card.name)) ? '已复制 · ' + card.name : '请手动复制')
                      else if (id === 'delete') {
                        setItems((prev) => prev.filter((item) => item.id !== card.id))
                        setPicked((prev) => prev.filter((id) => id !== card.id))
                        notify(`已删除「${card.name}」`)
                      }
                    }}
                  />
                </div>
              </Card>
            )
          })}
        </Grid>
      )}

      <Dialog
        open={deleteDialogOpen}
        title={`删除 ${picked.length} 张人物卡`}
        closeLabel="关闭"
        onClose={() => setDeleteDialogOpen(false)}
        footer={
          <Inline gap={8}>
            <Button onClick={() => setDeleteDialogOpen(false)}>取消</Button>
            <Button
              variant="outline"
              danger
              onClick={() => {
                setItems((prev) => prev.filter((c) => !picked.includes(c.id)))
                notify(
                  deleteChatsToo
                    ? `已删除 ${picked.length} 张人物卡及关联游玩记录`
                    : `已删除 ${picked.length} 张人物卡（保留游玩记录）`,
                )
                setPicked([])
                setMulti(false)
                setDeleteDialogOpen(false)
              }}
            >
              {deleteChatsToo ? '一起彻底删除' : '保留游玩记录'}
            </Button>
          </Inline>
        }
      >
        <Stack gap={12}>
          <Text variant="secondary">
            删除后无法恢复所选人物卡文件。你可以选择是否同时彻底删除它们的游玩记录。
          </Text>
          <Checkbox label="同时彻底删除关联游玩记录" checked={deleteChatsToo} onChange={setDeleteChatsToo} />
        </Stack>
      </Dialog>

      <Dialog
        open={!!playCard}
        title={playCard ? `开始游玩 · ${playCard.name}` : ''}
        closeLabel="关闭"
        onClose={() => setPlayCard(null)}
      >
        已选择「{playCard?.name}」。预览到此为止，不会创建真实会话。
      </Dialog>
    </Stack>
  )
}

export default function Demo() {
  return (
    <div className="tavern-example">
      <div className="sheet">
        <TavernUIProvider>
          <CardLibrary />
        </TavernUIProvider>
      </div>
    </div>
  )
}
