import { FilterPill as Pill } from './patterns'
import React, { useMemo, useState } from 'react'
import {
  Badge,
  Button,
  Dialog,
  DisclosureRow,
  Dropdown,
  Icon,
  IconButton,
  Inline,
  Checkbox,
  SearchInput,
  Section,
  Segmented,
  Tabs,
  Select,
  SettingRow,
  Stack,
  Switch,
  Text,
  Textarea,
  TavernUIProvider,
  useToast,
} from '@dsh-tavern/ui'
const originalBody = `### 第二章 · 石板路上的灯

你把旧地址簿摊在柜台上翻看，
翻到“花”字栏时掉出一张老照片。

林澄看了一眼说：“这是周姨，以前在石板路尽头开花店。
每年开放日灯塔门口的花都是她送的。”

照片背面写着：“等灯亮起来，一起回家。”

雨停了，你们走到石板路尽头，旧花店二楼亮着灯。
林澄收好伞，等你决定要不要敲门。`

const polishedBody = `### 第二章 · 石板路上的灯

你把旧地址簿摊在柜台上，一页页往后翻。
纸页受了潮，边角微微卷起，翻到“花”字栏时滑出一张照片。

“是周姨。”林澄俯身看了一眼，声音轻了下来，
“以前在石板路尽头开花店，每年开放日的花都是她送的。”

她把照片翻过来，背面铅笔字有些淡：“等灯亮起来，一起回家。”

窗外的雨渐渐停了，码头的灯一盏接一盏亮起。
旧花店二楼透出暖黄的光，林澄收好伞站在门口，等你决定。`

const mvuUpdates = [
  { path: '/stat_data/时间与天气', from: '初秋·傍晚·小雨', to: '初秋·傍晚·雨停' },
  { path: '/stat_data/当前位置', from: '灯塔镇邮局', to: '旧花店门口' },
  {
    path: '/stat_data/随身物品',
    from: '邮差包、旧地址簿、未署名的信',
    to: '邮差包、旧地址簿、未署名的信、开放日照片',
  },
  {
    path: '/stat_data/当前线索',
    from: '找出蓝色鸢尾花印章与旧花店的联系',
    to: '开放日照片里的周姨可能认识收件人',
  },
]

const candidateActions = [
  { id: 'c1', tag: '推进', text: '抬手敲响旧花店的木门，询问楼上是否有人在。' },
  { id: 'c2', tag: '观察', text: '先查看窗台下那排刚浇过水的花盆，确认最近来过的人。' },
  { id: 'c3', tag: '林澄', text: '把开放日照片递给林澄，问她五年前花店关门前的事。' },
]

const contextSegments = [
  {
    id: 'sys-core',
    role: 'system · 系统提示词',
    source: '系统',
    cache: '一致前缀',
    tokens: 1240,
    preview: '遵循 DSH Tavern 叙事协作规范，前台专心写正文，变量结算交由后台按规则执行。',
  },
  {
    id: 'wb-head',
    role: 'system · 世界书（注入头部）',
    source: '世界书',
    cache: '一致前缀',
    tokens: 1860,
    preview: '「灯塔小镇设定集」常驻头部条目 × 1 · 静态前缀已命中缓存。',
  },
  {
    id: 'card-base',
    role: 'system · 人物卡设定',
    source: '人物卡',
    cache: '一致前缀',
    tokens: 1620,
    preview: '灯塔小镇 · 雨夜来信（林澄，28 岁，灯塔管理员）+ 写作 Skill × 2。',
  },
  {
    id: 'tools-def',
    role: 'tools · 工具定义',
    source: '工具',
    cache: '一致前缀',
    tokens: 890,
    preview: 'worldbook_search, card_read, memory_search, dice',
  },
  {
    id: 'wb-tail',
    role: 'messages[4] · 状态与尾部世界书',
    source: '状态',
    cache: '本次新增',
    tokens: 520,
    preview: '时间：初秋·傍晚·雨停；位置：旧花店门口；Guide：节奏放慢一点，林澄每次开口不超过三句。',
  },
]

const backgroundSegments = [
  {
    id: 'bg-system',
    role: 'system · 后台结算',
    source: '系统',
    cache: '一致前缀',
    tokens: 980,
    preview: '从本轮正文提取时间、地点和随身物品变化，按顺序提交更新。',
  },
  {
    id: 'bg-tools',
    role: 'tools · 变量工具',
    source: '工具',
    cache: '一致前缀',
    tokens: 430,
    preview: 'read_state, mvu_update',
  },
  {
    id: 'bg-state',
    role: 'messages · 本轮事件',
    source: '状态',
    cache: '本次新增',
    tokens: 250,
    preview: '雨停后抵达旧花店，获得开放日照片。',
  },
]

function usage(segments: typeof contextSegments) {
  const totalTokens = segments.reduce((sum, segment) => sum + segment.tokens, 0)
  const cachedTokens = segments.reduce(
    (sum, segment) => sum + (segment.cache === '一致前缀' ? segment.tokens : 0),
    0,
  )
  return { totalTokens, cachedTokens, hitRate: ((100 * cachedTokens) / totalTokens).toFixed(1) + '%' }
}
const foreground = usage(contextSegments)
const background = usage(backgroundSegments)
const polishedParagraphs = polishedBody.split('\n\n')

export default function Demo() {
  return (
    <TavernUIProvider>
      <Conversation />
    </TavernUIProvider>
  )
}
function Conversation() {
  const [view, setView] = useState<'chat' | 'polish' | 'context'>('chat')
  const [polished, setPolished] = useState(true)
  const [autoPolish, setAutoPolish] = useState(true)
  const [polishModel, setPolishModel] = useState('跟随正文模型')
  const [receiptOpen, setReceiptOpen] = useState(false)
  const [candidates, setCandidates] = useState(candidateActions)
  const [candidatesOpen, setCandidatesOpen] = useState(true)
  const [regenOpen, setRegenOpen] = useState(false)
  const [regenGuidance, setRegenGuidance] = useState(
    '保留事件，但减少旁白解释；多写林澄的小动作，对白更短一些。',
  )
  const [sent, setSent] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const [statusOpen, setStatusOpen] = useState(false)
  const [guides, setGuides] = useState<string[]>([
    '节奏放慢一点，多写环境和人物的小动作；林澄每次开口不超过三句。',
  ])
  const [newGuide, setNewGuide] = useState('')
  const [contextScope, setContextScope] = useState<'fg' | 'bg'>('fg')
  const [sourceFilter, setSourceFilter] = useState('全部')
  const [contextQuery, setContextQuery] = useState('')
  const [undoOpen, setUndoOpen] = useState(false)
  const [undoAck, setUndoAck] = useState(false)
  const { show } = useToast()

  function notify(text: string) {
    show({ title: text, tone: 'success' })
  }

  const segments = contextScope === 'fg' ? contextSegments : backgroundSegments
  const { totalTokens, cachedTokens, hitRate } = contextScope === 'fg' ? foreground : background
  const filteredSegments = useMemo(() => {
    const q = contextQuery.trim()
    return segments.filter(
      (seg) =>
        (sourceFilter === '全部' || seg.source === sourceFilter) &&
        (!q || seg.role.includes(q) || seg.preview.includes(q) || seg.source.includes(q)),
    )
  }, [sourceFilter, contextQuery, segments])

  return (
    <div className="tavern-example">
      <div className="sheet">
        <div className="ex-chat-shell">
          {/* Real DSH Tavern Conversation Top Bar */}
          <header className="ex-chat-head">
            <div className="ex-chat-title">
              <Inline gap={8}>
                <Text variant="heading">雨夜来信</Text>
                <Badge tone="neutral">第 2 轮</Badge>
              </Inline>
              <Text variant="caption" tone="tertiary">
                灯塔小镇 · 雨夜来信 · 公开样例
              </Text>
            </div>
            <Inline gap={8}>
              <Button size="sm" variant="outline" onClick={() => setStatusOpen(true)}>
                酒馆状态
              </Button>
              <Dropdown
                label="导出"
                size="sm"
                align="end"
                items={[
                  { id: 'save', label: '存档 (.zip)' },
                  { id: 'log', label: '日志（用于排查错误）' },
                  { id: 'md', label: '故事正文 (.md)' },
                  { id: 'jsonl', label: 'SillyTavern 聊天记录 (.jsonl)' },
                ]}
                onSelect={() => notify('预览模式不会导出本地文件')}
              />
            </Inline>
          </header>

          {/* Real DSH Tavern View Tabs: 对话 | 精修 | 完整上下文 */}
          <Tabs
            variant="pill"
            label="会话视图"
            size="sm"
            value={view}
            onChange={(v) => setView(v as typeof view)}
            items={[
              { id: 'chat', label: '对话', panelId: 'tavern-view-panel' },
              { id: 'polish', label: '精修', panelId: 'tavern-view-panel' },
              { id: 'context', label: '完整上下文', panelId: 'tavern-view-panel' },
            ]}
          />

          <div role="tabpanel" id="tavern-view-panel" className="ex-chat-panel">
            {view === 'chat' && (
              <Stack gap={16}>
                {/* Player input bubble */}
                <div className="ex-chat-user-row">
                  <div className="ex-chat-user-bubble">
                    我把旧地址簿摊在柜台上，翻到“花”字那一栏看看有没有和蓝色鸢尾印章有关的记录。
                  </div>
                </div>

                {/* Assistant story floor */}
                <div className="ex-chat-assistant">
                  <div className="ex-assistant-prose">
                    {(polished ? polishedBody : originalBody)
                      .split('\n\n')
                      .map((paragraph, i) =>
                        i === 0 ? (
                          <strong key={i}>{paragraph.replace(/^### /, '')}</strong>
                        ) : (
                          <div key={i}>{paragraph}</div>
                        ),
                      )}
                  </div>

                  {/* Floor status badges */}
                  <Inline gap={8}>
                    {polished && (
                      <Pill active onClick={() => setView('polish')}>
                        已精修 · 查看对比
                      </Pill>
                    )}
                    <Text variant="caption" tone="tertiary" tabular>
                      用量 6.1k tok · 缓存命中 {foreground.hitRate}
                    </Text>
                  </Inline>

                  {/* Real MVU Variable Receipt collapsible row */}
                  <DisclosureRow
                    label={`变量已更新 · ${mvuUpdates.length} 项`}
                    open={receiptOpen}
                    onToggle={() => setReceiptOpen((v) => !v)}
                    action={
                      <Button size="sm" variant="ghost" onClick={() => notify('已重新结算本轮变量')}>
                        重新结算变量
                      </Button>
                    }
                  >
                    <Stack gap={8} className="ex-receipt-list">
                      {mvuUpdates.map((item) => (
                        <div key={item.path} className="ex-receipt-item">
                          <Text variant="captionStrong" tone="secondary">
                            设置 {item.path}
                          </Text>
                          <Text variant="caption" tone="tertiary">
                            {item.from} → {item.to}
                          </Text>
                        </div>
                      ))}
                    </Stack>
                  </DisclosureRow>

                  {/* Real Turn Dock Actions */}
                  <Inline justify="space-between" gap={8} className="ex-turn-dock">
                    <Inline gap={8}>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setCandidatesOpen(true)
                          setCandidates(([first, ...rest]) => [...rest, first])
                          notify('已更新本轮候选项')
                        }}
                      >
                        重新生成候选项
                      </Button>
                      <Button
                        size="sm"
                        variant={regenOpen ? 'primary' : 'outline'}
                        onClick={() => setRegenOpen((v) => !v)}
                      >
                        重新生成正文
                      </Button>
                      <Dropdown
                        label="更多"
                        size="sm"
                        variant="outline"
                        align="end"
                        items={[
                          { id: 'compress', label: '压缩上下文' },
                          { id: 'debug', label: '遇到问题？交给调试 Agent' },
                          { type: 'separator', id: 'sep' },
                          { id: 'rollback', label: '回退上一轮', danger: true },
                        ]}
                        onSelect={(id) => {
                          if (id === 'debug') notify('已将本轮记录与日志交给卡片调试 Agent（预览）')
                          else if (id === 'compress') notify('已触发上下文压缩预览')
                          else notify('预览模式不会删除真实楼层')
                        }}
                      />
                    </Inline>
                  </Inline>

                  {/* Real Inline Rewrite / Polish Guidance Panel (matches rewrite-body.png) */}
                  {regenOpen && (
                    <div className="ex-regen-card">
                      <Stack gap={12}>
                        <Inline justify="space-between" gap={8}>
                          <Text variant="secondaryStrong">重新生成正文</Text>
                          <Text variant="caption" tone="tertiary">
                            生成后直接替换当前正文
                          </Text>
                        </Inline>
                        <Textarea
                          aria-label="重写指导意见"
                          autoSize
                          value={regenGuidance}
                          onChange={(e) => setRegenGuidance(e.target.value)}
                          placeholder="输入对本轮正文的指导意见（可选）"
                        />
                        <Inline justify="flex-end" gap={8}>
                          <Button size="sm" variant="ghost" onClick={() => setRegenOpen(false)}>
                            取消
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setPolished(true)
                              setRegenOpen(false)
                              notify('已应用示例精修稿')
                            }}
                          >
                            精修
                          </Button>
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              setRegenOpen(false)
                              setPolished(!polished)
                              notify('已切换示例正文，预览不调用模型')
                            }}
                          >
                            切换示例正文
                          </Button>
                        </Inline>
                      </Stack>
                    </div>
                  )}
                </div>

                {/* Real Collapsible Candidate Actions Panel */}
                {sent.map((text, i) => (
                  <div key={i} className="ex-chat-user-row">
                    <div className="ex-chat-user-bubble">{text}</div>
                  </div>
                ))}
                <div className="ex-candidates-box">
                  <DisclosureRow
                    label={`接下来的行动 · ${candidates.length} 个`}
                    open={candidatesOpen}
                    onToggle={() => setCandidatesOpen((v) => !v)}
                  >
                    <Stack gap={8} style={{ paddingTop: 6 }}>
                      {candidates.map((c, i) => (
                        <button
                          key={c.id}
                          type="button"
                          className="ex-candidate-item"
                          onClick={() => {
                            setDraft(c.text)
                            notify('已填入下方输入框')
                          }}
                        >
                          <Badge tone="neutral">{i + 1}</Badge>
                          <Badge tone="accent">{c.tag}</Badge>
                          <span className="ex-candidate-text">{c.text}</span>
                        </button>
                      ))}
                    </Stack>
                  </DisclosureRow>
                </div>

                {/* Bottom composer dock + Context Cache Meter */}
                <div className="ex-composer">
                  <Textarea
                    aria-label="发送消息"
                    autoSize
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="发消息或点击上方候选项填入，/ 调用指令"
                  />
                  <div className="ex-composer-bar">
                    <button type="button" className="ex-cache-meter" onClick={() => setView('context')}>
                      <span>缓存命中 {foreground.hitRate} · 6.1k / 128k</span>
                    </button>
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={!draft.trim()}
                      onClick={() => {
                        setSent((prev) => [...prev, draft.trim()])
                        setDraft('')
                      }}
                    >
                      发送
                    </Button>
                  </div>
                </div>
              </Stack>
            )}

            {view === 'polish' && (
              <Stack gap={16}>
                <Section title="精修设置" variant="settings">
                  <SettingRow title="自动精修" description="每轮正文生成后自动对照文风与人物一致性精修">
                    <Switch label="自动精修" checked={autoPolish} onChange={setAutoPolish} />
                  </SettingRow>
                  <SettingRow title="精修模型">
                    <Select
                      aria-label="精修模型"
                      value={polishModel}
                      onChange={setPolishModel}
                      options={['跟随正文模型', 'deepseek-reasoner', 'deepseek-chat']}
                    />
                  </SettingRow>
                </Section>

                <Inline justify="space-between" gap={8}>
                  <Stack gap={4}>
                    <Text variant="secondaryStrong">精修结果</Text>
                    <Text variant="caption" tone="tertiary">
                      自动精修 · 第 2 轮 · 改了 4 段 · 用时 4.2 秒
                    </Text>
                  </Stack>
                  <Button
                    size="sm"
                    variant="outline"
                    danger
                    disabled={!polished}
                    onClick={() => {
                      setUndoAck(false)
                      setUndoOpen(true)
                    }}
                  >
                    {polished ? '撤销精修' : '已恢复原文'}
                  </Button>
                </Inline>

                <Section title="第 2 轮 · 原文与精修" variant="plain">
                  <Stack gap={12}>
                    {originalBody.split('\n\n').map((paragraph, i) => {
                      const next = polishedParagraphs[i]
                      return paragraph === next ? (
                        <div key={i}>{paragraph.replace(/^### /, '')}</div>
                      ) : (
                        <Stack key={i} gap={4}>
                          <del>{paragraph}</del>
                          <ins>{next}</ins>
                        </Stack>
                      )
                    })}
                  </Stack>
                </Section>

                <Section title="修改原因" variant="settings">
                  <SettingRow
                    title="1. 补足物件细节"
                    description="补充旧地址簿受潮卷角与铅笔淡字，增强现场质感"
                  />
                  <SettingRow
                    title="2. 收紧角色对白"
                    description="符合 Guide「林澄每次开口不超过三句」与克制微动作设定"
                  />
                  <SettingRow
                    title="3. 增强雨停光影"
                    description="用码头亮灯与二楼暖黄窗户衔接敲门前的悬念"
                  />
                </Section>
              </Stack>
            )}

            {view === 'context' && (
              <Stack gap={16}>
                <Inline justify="space-between" gap={8}>
                  <Segmented
                    aria-label="上下文范围"
                    size="sm"
                    value={contextScope}
                    onChange={(v) => {
                      setContextScope(v as typeof contextScope)
                      setSourceFilter('全部')
                    }}
                    options={[
                      { value: 'fg', label: '前台' },
                      { value: 'bg', label: '后台' },
                    ]}
                  />
                  <Badge tone="success">健康 · 实际命中 {hitRate}</Badge>
                </Inline>

                {/* Cache hit ratio summary bar */}
                <div className="ex-cache-card">
                  <Inline justify="space-between" gap={8}>
                    <Text variant="secondaryStrong">前缀缓存命中率</Text>
                    <Text variant="caption" tone="tertiary" tabular>
                      读缓存 {cachedTokens.toLocaleString()} tok · 新增 {totalTokens - cachedTokens} tok
                    </Text>
                  </Inline>
                  <div className="ex-cache-bar" aria-hidden>
                    <div className="ex-cache-bar-hit" style={{ width: hitRate }} />
                    <div className="ex-cache-bar-new" style={{ flex: 1 }} />
                  </div>
                </div>

                <SearchInput
                  label="搜索提示词、来源或工具…"
                  value={contextQuery}
                  onChange={(e) => setContextQuery(e.target.value)}
                />

                <Inline gap={8}>
                  {['全部', ...new Set(segments.map((segment) => segment.source))].map((src) => (
                    <Pill key={src} active={sourceFilter === src} onClick={() => setSourceFilter(src)}>
                      {src}
                    </Pill>
                  ))}
                </Inline>

                <Section title="发送顺序分段" variant="settings">
                  {!filteredSegments.length && <Text tone="secondary">没有匹配的分段</Text>}
                  {filteredSegments.map((seg) => (
                    <SettingRow key={seg.id} title={seg.role} description={seg.preview} layout="vertical">
                      <Inline gap={8}>
                        <Badge tone="neutral">{seg.source}</Badge>
                        <Badge tone={seg.cache === '一致前缀' ? 'success' : 'accent'}>{seg.cache}</Badge>
                        <Text variant="caption" tone="tertiary" tabular>
                          {seg.tokens} tok
                        </Text>
                      </Inline>
                    </SettingRow>
                  ))}
                </Section>

                <div className="ex-inspector-card">
                  <strong>本轮请求上下文快照</strong>
                  <pre>
                    {JSON.stringify(
                      {
                        scope: contextScope === 'fg' ? 'foreground' : 'background',
                        session: 'lighthouse-rainy-letter-02',
                        preset: '不使用酒馆预设',
                        cacheHitRate: hitRate,
                        worldbookHead: contextScope === 'fg' ? ['灯塔镇基础设定'] : [],
                        worldbookTail: contextScope === 'fg' ? ['当前状态与值班簿'] : [],
                        tokens: {
                          cachedRead: cachedTokens,
                          uncachedNew: totalTokens - cachedTokens,
                          total: totalTokens,
                        },
                      },
                      null,
                      2,
                    )}
                  </pre>
                </div>
              </Stack>
            )}
          </div>
        </div>

        {/* Real DSH Tavern Status & Guide Panel Dialog */}
        <Dialog
          open={statusOpen}
          title="酒馆状态 · 灯塔小镇"
          closeLabel="关闭"
          onClose={() => setStatusOpen(false)}
        >
          <Stack gap={16}>
            <Section title="灯塔镇值班簿（MVU 状态栏）" variant="settings">
              <SettingRow title="时间与天气">
                <Text variant="secondaryStrong">初秋 · 傍晚 · 雨停</Text>
              </SettingRow>
              <SettingRow title="当前位置">
                <Text variant="secondaryStrong">旧花店门口</Text>
              </SettingRow>
              <SettingRow title="同行人物">
                <Text variant="secondaryStrong">林澄 · 灯塔管理员</Text>
              </SettingRow>
              <SettingRow title="当前线索" description="开放日照片里的周姨可能认识收件人。" />
            </Section>

            <Section
              title="Guide"
              badge={<Badge tone="neutral">{guides.length} 条</Badge>}
              description="本局持续生效的要求，同时注入前台正文与后台结算"
              variant="settings"
            >
              {guides.map((g, idx) => (
                <SettingRow key={idx} title={g}>
                  <IconButton
                    variant="ghost"
                    size="sm"
                    name="trash"
                    label="删除 Guide"
                    onClick={() => setGuides((prev) => prev.filter((_, i) => i !== idx))}
                  />
                </SettingRow>
              ))}
              <SettingRow title="添加新 Guide" layout="vertical">
                <Stack gap={8} style={{ width: '100%' }}>
                  <Textarea
                    aria-label="新增 Guide 内容"
                    autoSize
                    value={newGuide}
                    onChange={(e) => setNewGuide(e.target.value)}
                    placeholder="例如：这段先放慢节奏，让角色把话说完，暂时不要推进到第二天。"
                  />
                  <Inline justify="flex-end">
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={!newGuide.trim()}
                      onClick={() => {
                        setGuides((prev) => [...prev, newGuide.trim()])
                        setNewGuide('')
                        notify('已添加本局 Guide')
                      }}
                    >
                      添加 Guide
                    </Button>
                  </Inline>
                </Stack>
              </SettingRow>
            </Section>
          </Stack>
        </Dialog>

        <Dialog
          open={undoOpen}
          title="撤销第 2 轮精修？"
          description="将恢复本轮精修前的正文原文，已应用的改动会被丢弃。"
          closeLabel="关闭"
          onClose={() => setUndoOpen(false)}
          footer={
            <Inline>
              <Button onClick={() => setUndoOpen(false)}>取消</Button>
              <Button
                danger
                disabled={!undoAck}
                onClick={() => {
                  setPolished(false)
                  setUndoOpen(false)
                  notify('已撤销精修，恢复原文')
                }}
              >
                确认撤销
              </Button>
            </Inline>
          }
        >
          <Checkbox
            label="我已确认恢复第 2 轮原文（仅影响当前预览）"
            checked={undoAck}
            onChange={setUndoAck}
          />
        </Dialog>
      </div>
    </div>
  )
}
