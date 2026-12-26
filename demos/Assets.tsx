import { FilterPill as Pill } from './patterns'
import React, { useMemo, useState } from 'react'
import {
  Badge,
  Button,
  Dialog,
  EmptyState,
  Icon,
  Inline,
  Input,
  ListItem,
  TavernUIProvider,
  PanelHeader,
  Section,
  Segmented,
  Select,
  SettingRow,
  Stack,
  Switch,
  Tabs,
  Text,
  Textarea,
  fileSizeText,
  useToast,
} from '@dsh-tavern/ui'
import { sceneDataUrl } from './Scene'
import { Toolbar } from './patterns'

type AssetCategory = 'cg' | 'bg' | 'char' | 'ambience' | 'style'
type LampState = '常驻' | '触发' | '关闭'

type AssetEntry = {
  id: string
  category: AssetCategory
  name: string
  lamp: LampState
  scene?: number
  keys: string
  condition?: string
  usage: string
  variants?: string[]
  activeVariant?: string
  focuses?: string[]
  focus?: string
  loop?: boolean
  size?: number
}

const initialAssets: AssetEntry[] = [
  {
    id: 'cg-rainy-lighthouse',
    category: 'cg',
    name: '雨夜灯塔与旧花店',
    lamp: '触发',
    scene: 1,
    keys: '旧花店、灯塔亮起、鸢尾',
    condition: '/stat_data/当前位置 == "旧花店门口"',
    usage: '雨停后灯塔第一盏灯亮起、林澄收起雨伞站在花店门口时触发过场 CG。',
    variants: ['雨夜微光', '灯火初明'],
    activeVariant: '雨夜微光',
    focuses: ['完整图', '灯塔远景', '人物特写'],
    size: 1_420_000,
  },
  {
    id: 'cg-postoffice-letter',
    category: 'cg',
    name: '柜台上的未署名信',
    lamp: '触发',
    scene: 0,
    keys: '未署名信、蓝色鸢尾、印章',
    condition: '/stat_data/当前位置 == "灯塔镇邮局"',
    usage: '第一章开场展示泛黄信封右下角的蓝色鸢尾花印章。',
    variants: ['柜台特写', '雨窗倒影'],
    activeVariant: '柜台特写',
    focuses: ['完整图', '信封印章'],
    size: 1_180_000,
  },
  {
    id: 'bg-stone-street',
    category: 'bg',
    name: '石板路与防波堤码头',
    lamp: '常驻',
    scene: 2,
    keys: '石板路、码头、防波堤',
    usage: '灯塔镇室外主场景，按时间段自动切换白天 / 黄昏 / 夜晚变体。',
    variants: ['白天', '黄昏', '夜晚'],
    activeVariant: '夜晚',
    size: 1_860_000,
  },
  {
    id: 'bg-flower-shop',
    category: 'bg',
    name: '鸢尾花房门口',
    lamp: '触发',
    scene: 7,
    keys: '花店、鸢尾花房、橱窗',
    usage: '第二章抵达停业五年的旧花店时切换。',
    variants: ['雨停傍晚', '晴天午后'],
    activeVariant: '雨停傍晚',
    size: 1_320_000,
  },
  {
    id: 'char-lincheng',
    category: 'char',
    name: '林澄 · 灯塔管理员',
    lamp: '常驻',
    scene: 5,
    keys: '林澄',
    usage: '深蓝雨衣与常规值班服两套服装，支持 9 种默认情绪差分。',
    variants: ['平和', '微笑', '沉思', '担忧'],
    activeVariant: '平和',
  },
  {
    id: 'amb-harbor-rain',
    category: 'ambience',
    name: '海边细雨与潮汐声',
    lamp: '常驻',
    keys: '雨夜、海浪、傍晚',
    usage: '室内外雨夜对话的底层环境音，音量柔和不盖过对白。',
    loop: true,
    size: 4_820_000,
  },
  {
    id: 'style-lighthouse',
    category: 'style',
    name: '灯塔镇克制演出风格',
    lamp: '常驻',
    keys: '',
    usage: '保持镜头沉静，换景间隔不低于 2 轮；仅在关键线索揭晓或情感转折时切入 CG，避免频繁闪烁。',
  },
]

const cataloguePacks = [
  {
    id: 'official-coast',
    name: '官方精选 · 海边小镇与雨夜素材包',
    author: 'DSH Tavern 官方',
    summary: '4 张背景 · 2 张 CG · 2 段环境音',
    size: 14_200_000,
    status: 'installed' as const,
    official: true,
  },
  {
    id: 'official-sfx',
    name: '官方精选 · 日常界面与环境音效',
    author: 'DSH Tavern 官方',
    summary: '12 段音效 · 3 段环境音',
    size: 6_400_000,
    status: 'updatable' as const,
    official: true,
  },
  {
    id: 'community-noir',
    name: '社区精选 · 轻悬疑舞台皮肤',
    author: 'Tavern Community',
    summary: '2 套舞台皮肤 · 1 份演出风格',
    size: 2_900_000,
    status: 'available' as const,
    official: false,
  },
]

function AssetsWorkbench() {
  const message = useToast()
  const [scope, setScope] = useState('本卡')
  const [category, setCategory] = useState<AssetCategory>('cg')
  const [items, setItems] = useState<AssetEntry[]>(initialAssets)
  const [selectedId, setSelectedId] = useState<string>('cg-rainy-lighthouse')
  const [query, setQuery] = useState('')
  const [lampFilter, setLampFilter] = useState('全部')
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop')
  const [drafts, setDrafts] = useState<Record<string, Partial<AssetEntry>>>({})
  const [lightbox, setLightbox] = useState<AssetEntry | null>(null)
  const [getSheetOpen, setGetSheetOpen] = useState(false)
  const [packUrl, setPackUrl] = useState('')
  const [installedIds, setInstalledIds] = useState<string[]>(['official-coast'])
  const categoryItems = useMemo(() => {
    const q = query.trim()
    return items.filter(
      (item) =>
        item.category === category &&
        (lampFilter === '全部' || item.lamp === lampFilter) &&
        (!q || item.name.includes(q) || item.keys.includes(q)),
    )
  }, [items, category, lampFilter, query])

  const selected = categoryItems.find((item) => item.id === selectedId) ?? categoryItems[0]
  const draft = selected && drafts[selected.id]
  const activeEntry = selected && { ...selected, ...draft }
  const activeFocus = activeEntry?.focus ?? activeEntry?.focuses?.[0] ?? '完整图'

  function updateEntry(id: string, patch: Partial<AssetEntry>, defer = false) {
    if (defer) {
      setDrafts((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }))
    } else {
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))
    }
  }

  function clearDraft(id: string) {
    setDrafts((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }

  function handleCategoryChange(next: AssetCategory) {
    setCategory(next)
    const first = items.find((i) => i.category === next)
    setSelectedId(first?.id ?? '')
  }

  const lampTone = (lamp: LampState) => (lamp === '常驻' ? 'accent' : lamp === '触发' ? 'success' : 'neutral')

  return (
    <Stack gap={16} className="ex-page">
      <PanelHeader title="灯塔小镇素材包" description="舞台素材工作台 · 管理 CG、背景变体、人物差分与环境音">
        <Select
          aria-label="素材包作用范围"
          variant="outline"
          size="sm"
          value={scope}
          onChange={(v) => {
            setScope(v)
            message.show(`素材包已切换为「${v}」`)
          }}
          options={['本卡', '全局', '关闭']}
        />
        <Button
          size="sm"
          variant="primary"
          icon={<Icon name="download" size={14} />}
          onClick={() => setGetSheetOpen(true)}
        >
          获取素材包
        </Button>
      </PanelHeader>

      <div className="ex-tabs-scroll">
        <Tabs
          label="素材分类"
          size="md"
          value={category}
          onChange={(v) => handleCategoryChange(v as AssetCategory)}
          items={[
            { id: 'cg', label: 'CG', badge: items.filter((i) => i.category === 'cg').length },
            { id: 'bg', label: '背景', badge: items.filter((i) => i.category === 'bg').length },
            { id: 'char', label: '人物', badge: items.filter((i) => i.category === 'char').length },
            {
              id: 'ambience',
              label: '环境音',
              badge: items.filter((i) => i.category === 'ambience').length,
            },
            {
              id: 'style',
              label: '风格',
              badge: items.filter((i) => i.category === 'style').length,
            },
          ].map((item) => ({ ...item, panelId: 'asset-panel' }))}
        />
      </div>

      <div className="ex-book-layout" id="asset-panel" role="tabpanel">
        {/* Left item list rail */}
        <Stack gap={12} className="ex-book-rail">
          <Toolbar label="搜索条目" value={query} onChange={setQuery}>
            <Select
              aria-label="灯态筛选"
              variant="outline"
              size="sm"
              value={lampFilter}
              onChange={setLampFilter}
              options={['全部', '常驻', '触发', '关闭']}
            />
          </Toolbar>

          <Section title="条目列表" variant="settings">
            {categoryItems.length ? (
              categoryItems.map((item) => (
                <ListItem
                  key={item.id}
                  compact
                  title={item.name}
                  description={item.keys || (item.category === 'style' ? '导演演出要求' : '常驻素材')}
                  selected={activeEntry?.id === item.id}
                  onClick={() => {
                    setSelectedId(item.id)
                  }}
                >
                  <Badge tone={lampTone(item.lamp)}>{item.lamp}</Badge>
                </ListItem>
              ))
            ) : (
              <div className="ex-dashed-row">
                <Text variant="caption" tone="tertiary">
                  当前筛选无条目
                </Text>
              </div>
            )}
          </Section>
        </Stack>

        {/* Right detail editor */}
        <div className="ex-book-detail">
          {!activeEntry ? (
            <EmptyState title="选择一个素材条目查看详情" />
          ) : (
            <div className="ex-editor-card">
              <Stack gap={16}>
                <Inline justify="space-between" gap={8}>
                  <Stack gap={4}>
                    <Text variant="heading">{activeEntry.name}</Text>
                    <Text variant="caption" tone="tertiary">
                      {activeEntry.size ? fileSizeText(activeEntry.size) + ' · ' : ''}
                      {activeEntry.category === 'cg'
                        ? 'CG 编辑器 · 支持电脑/手机安全区与构图焦点'
                        : '修改即时生效'}
                    </Text>
                  </Stack>
                  {activeEntry.category === 'cg' && (
                    <Segmented
                      aria-label="预览视口"
                      size="sm"
                      value={viewport}
                      onChange={(v) => setViewport(v as typeof viewport)}
                      options={[
                        { value: 'desktop', label: '电脑' },
                        { value: 'mobile', label: '手机' },
                      ]}
                    />
                  )}
                </Inline>

                {/* Visual preview for CG / BG / Char */}
                {activeEntry.scene !== undefined && (
                  <div
                    className={
                      'ex-cg-stage' +
                      (viewport === 'mobile' && activeEntry.category === 'cg' ? ' is-mobile' : '')
                    }
                  >
                    <button type="button" className="ex-zoom" onClick={() => setLightbox(activeEntry)}>
                      <img
                        src={sceneDataUrl(activeEntry.scene)}
                        alt={activeEntry.name}
                        className="ex-cg-stage-img"
                      />
                    </button>
                    {activeEntry.category === 'cg' && (
                      <div className="ex-cg-safe-box" aria-hidden>
                        <span>对白安全区 · {activeFocus}</span>
                      </div>
                    )}
                    <span className="ex-cg-badge">{activeEntry.activeVariant ?? activeEntry.lamp}</span>
                  </div>
                )}

                {/* Variants / Expressions / Diffs */}
                {activeEntry.variants && (
                  <Stack gap={8}>
                    <Text variant="captionStrong" tone="secondary">
                      {activeEntry.category === 'cg'
                        ? '差分'
                        : activeEntry.category === 'char'
                          ? '情绪差分'
                          : '变体'}
                    </Text>
                    <Inline gap={8}>
                      {activeEntry.variants.map((v) => (
                        <Pill
                          key={v}
                          active={activeEntry.activeVariant === v}
                          onClick={() =>
                            updateEntry(activeEntry.id, { activeVariant: v }, activeEntry.category === 'cg')
                          }
                        >
                          {v}
                        </Pill>
                      ))}
                    </Inline>
                  </Stack>
                )}

                {/* CG Focus points */}
                {activeEntry.focuses && (
                  <Stack gap={8}>
                    <Text variant="captionStrong" tone="secondary">
                      构图焦点
                    </Text>
                    <Inline gap={8}>
                      {activeEntry.focuses.map((f) => (
                        <Pill
                          key={f}
                          active={activeFocus === f}
                          onClick={() => {
                            updateEntry(activeEntry.id, { focus: f }, true)
                          }}
                        >
                          {f}
                        </Pill>
                      ))}
                    </Inline>
                  </Stack>
                )}

                <div className="ex-editor-rows">
                  <SettingRow title="触发策略">
                    <Select
                      aria-label="触发策略"
                      value={activeEntry.lamp}
                      onChange={(v) =>
                        updateEntry(activeEntry.id, { lamp: v as LampState }, activeEntry.category === 'cg')
                      }
                      options={[
                        { id: '常驻', label: '常驻（蓝灯）' },
                        { id: '触发', label: '触发（绿灯）' },
                        { id: '关闭', label: '关闭' },
                      ]}
                    />
                  </SettingRow>

                  {activeEntry.category === 'ambience' && (
                    <SettingRow title="循环播放">
                      <Switch
                        label="循环播放"
                        checked={!!activeEntry.loop}
                        onChange={(loop) => updateEntry(activeEntry.id, { loop })}
                      />
                    </SettingRow>
                  )}

                  {activeEntry.category === 'cg' && (
                    <SettingRow title="出现条件" layout="vertical">
                      <Input
                        aria-label="出现条件"
                        value={activeEntry.condition ?? ''}
                        placeholder='如 /stat_data/当前位置 == "旧花店门口"'
                        onChange={(e) => updateEntry(activeEntry.id, { condition: e.target.value }, true)}
                      />
                    </SettingRow>
                  )}

                  {activeEntry.category !== 'style' && (
                    <SettingRow title="触发词" layout="vertical">
                      <Input
                        aria-label="素材触发词"
                        value={activeEntry.keys}
                        onChange={(e) =>
                          updateEntry(activeEntry.id, { keys: e.target.value }, activeEntry.category === 'cg')
                        }
                      />
                    </SettingRow>
                  )}
                </div>

                <Stack gap={8}>
                  <Text variant="captionStrong" tone="secondary">
                    {activeEntry.category === 'style' ? '演出要求正文' : '使用情景'}
                  </Text>
                  <Textarea
                    aria-label="使用情景"
                    autoSize
                    value={activeEntry.usage}
                    onChange={(e) =>
                      updateEntry(activeEntry.id, { usage: e.target.value }, activeEntry.category === 'cg')
                    }
                  />
                </Stack>

                {/* CG sticky unsaved bar (real DSH Tavern CG editor behavior) */}
                {activeEntry.category === 'cg' && draft && (
                  <div className="ex-sticky-save">
                    <Text variant="caption" tone="secondary">
                      有未保存的修改
                    </Text>
                    <Inline gap={8}>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          clearDraft(activeEntry.id)
                        }}
                      >
                        放弃修改
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          updateEntry(activeEntry.id, draft)
                          clearDraft(activeEntry.id)
                          message.show('已保存 CG 设置')
                        }}
                      >
                        保存
                      </Button>
                    </Inline>
                  </div>
                )}
              </Stack>
            </div>
          )}
        </div>
      </div>

      {lightbox && lightbox.scene !== undefined && (
        <Dialog open title={lightbox.name} closeLabel="关闭大图预览" onClose={() => setLightbox(null)}>
          <img width="100%" src={sceneDataUrl(lightbox.scene)} alt={lightbox.name} />
        </Dialog>
      )}

      {/* Real DSH Tavern PackGetSheet Dialog */}
      <Dialog open={getSheetOpen} title="获取素材包" closeLabel="关闭" onClose={() => setGetSheetOpen(false)}>
        <Stack gap={16}>
          <Inline gap={8}>
            <div style={{ flex: 1, minWidth: 160 }}>
              <Input
                aria-label="粘贴素材包链接"
                placeholder="粘贴素材包链接（.zip 或目录地址）"
                value={packUrl}
                onChange={(e) => setPackUrl(e.target.value)}
              />
            </div>
            <Button
              size="sm"
              variant="primary"
              disabled={!packUrl.trim()}
              onClick={() => {
                message.show('已解析素材包链接（预览不下载文件）')
                setPackUrl('')
              }}
            >
              获取
            </Button>
          </Inline>

          <label>
            选择本地 ZIP 素材包（仅预览文件信息）
            <input
              type="file"
              accept=".zip"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) message.show(file.name + ' · ' + fileSizeText(file.size))
              }}
            />
          </label>

          <Section title="素材目录" variant="settings">
            {cataloguePacks.map((pack) => {
              const isInstalled = installedIds.includes(pack.id)
              return (
                <ListItem
                  key={pack.id}
                  as="div"
                  compact
                  title={pack.name}
                  description={`${pack.summary} · ${fileSizeText(pack.size)}`}
                >
                  {pack.official && <Badge>官方精选</Badge>}
                  {isInstalled ? (
                    <Badge tone="success">已安装</Badge>
                  ) : (
                    <Button
                      size="sm"
                      variant={pack.status === 'updatable' ? 'primary' : 'outline'}
                      onClick={() => {
                        setInstalledIds((prev) => [...prev, pack.id])
                        message.show(`已安装「${pack.name}」`)
                      }}
                    >
                      {pack.status === 'updatable' ? '更新' : '安装'}
                    </Button>
                  )}
                </ListItem>
              )
            })}
          </Section>
        </Stack>
      </Dialog>
    </Stack>
  )
}

export default function Demo() {
  return (
    <div className="tavern-example">
      <div className="sheet">
        <TavernUIProvider>
          <AssetsWorkbench />
        </TavernUIProvider>
      </div>
    </div>
  )
}
