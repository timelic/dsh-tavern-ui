import React, { useState } from 'react'
import {
  Button,
  Card,
  ConnectionIndicator,
  DisclosureRow,
  Icon,
  Inline,
  InlineEditor,
  PanelHeader,
  QuotePreview,
  ReferenceChip,
  RiskConfirmation,
  SegmentedTabs,
  Stack,
  Text,
  TextShimmer,
  Timeline,
  UserMessageBubble,
  UserTextRun,
  useClipboardCopy,
  type ConnectionIndicatorState,
} from '@dsh-tavern/ui'
import { DiffBlock, JsonTree } from '@dsh-tavern/ui/blocks'
import { MarkdownText } from '@dsh-tavern/ui/markdown'

const mdLabels = {
  code: { copyLabel: '复制', copiedLabel: '已复制' },
  footnotes: '脚注',
}

const diffLabels = {
  copy: '复制',
  copied: '已复制',
  collapseAria: '收起未改动行',
  expandAria: (n: number) => `展开 ${n} 行`,
  collapse: '收起',
  expand: (n: number) => `展开 ${n} 行`,
}

const jsonLabels = {
  copyValue: '复制值',
  copyJson: '复制 JSON',
  copyPath: '复制路径',
  copyPrettyJson: '复制格式化 JSON',
  copyCompactJson: '复制紧凑 JSON',
  copied: '已复制',
  copyFailed: '复制失败',
  collapseNode: '收起节点',
  expandNode: '展开节点',
  copyButtonTitle: (action: string) => action,
}

const originalReply = '林舟看着海面说：船要开了，快走吧。\n雾很大，看不清灯塔。'
const polishedReply =
  '林舟望向起雾的防波堤，压低声音：“夜航船要解缆了，再不走就赶不上。”\n\n远处灯塔的微光在雾里明灭了一瞬，甲板上的钟声刚好敲响第二下。'

export default function Demo() {
  const [conn, setConn] = useState<ConnectionIndicatorState | undefined>('recovered')
  const [view, setView] = useState<'polish' | 'thinking' | 'context'>('polish')
  const [thoughtOpen, setThoughtOpen] = useState(true)
  const [running, setRunning] = useState(false)
  const [quoteVisible, setQuoteVisible] = useState(true)
  const [editingDraft, setEditingDraft] = useState(false)
  const [draft, setDraft] = useState('追上林舟，询问周五夜航客轮是否经过北岸旧码头')
  const [draftInput, setDraftInput] = useState(draft)
  const [sentNote, setSentNote] = useState('')
  const [riskOpen, setRiskOpen] = useState(false)
  const [riskAck, setRiskAck] = useState(false)
  const copy = useClipboardCopy(polishedReply)

  return (
    <div className="tavern-example">
      <div className="sheet">
        <Stack gap={16}>
          <PanelHeader
            title="对话思考与润色"
            description="林舟 · 夜航来信 · 第 6 回合"
            badge={
              <ConnectionIndicator
                state={conn}
                disconnectedLabel="连接断开，点击重连"
                connectingLabel="重连中"
                recoveredLabel="会话已连接"
                reconnectActionLabel="重连会话"
                restartActionLabel="重试连接"
                onReconnect={() => {
                  setConn('connecting')
                  window.setTimeout(() => setConn('recovered'), 700)
                }}
              />
            }
          >
            <Button size="sm" variant="outline" onClick={copy.copy}>
              {copy.state === 'copied' ? '已复制回复' : '复制润色版'}
            </Button>
            <Button
              size="sm"
              variant="outline"
              danger
              onClick={() => {
                setRiskAck(false)
                setRiskOpen(true)
              }}
            >
              清空分支
            </Button>
          </PanelHeader>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <UserMessageBubble style={{ maxWidth: 460 }}>
              <UserTextRun text="结合 " />
              <ReferenceChip appearance="file" label="渡口手记.json" title="查看渡口手记" />
              <UserTextRun text=" 与 " />
              <ReferenceChip appearance="skill" label="慢节奏叙事" title="查看叙事预设" />
              <UserTextRun text="，润色林舟在防波堤催促登船的这一段。" />
            </UserMessageBubble>
          </div>

          <SegmentedTabs
            label="回复检视模式"
            size="sm"
            value={view}
            onChange={setView}
            items={[
              { value: 'polish', label: '润色对比', id: 'dlg-polish', panelId: 'dlg-panel' },
              { value: 'thinking', label: '思考与记忆', id: 'dlg-thinking', panelId: 'dlg-panel' },
              { value: 'context', label: '上下文快照', id: 'dlg-context', panelId: 'dlg-panel' },
            ]}
          />

          <div id="dlg-panel">
            {view === 'polish' && (
              <Stack gap={12}>
                <DiffBlock
                  labels={diffLabels}
                  diffs={[{ path: '第 6 回合 · 润色对比.md', oldText: originalReply, newText: polishedReply }]}
                />
                <Card padding="md">
                  <Stack gap={6}>
                    <Text variant="captionStrong" tone="tertiary">
                      润色后正文预览（MarkdownText）
                    </Text>
                    <MarkdownText text={polishedReply} labels={mdLabels} />
                  </Stack>
                </Card>
              </Stack>
            )}

            {view === 'thinking' && (
              <Stack gap={12}>
                <Card padding="md">
                  <Stack gap={12}>
                    <Inline justify="space-between">
                      <Text variant="secondaryStrong">后台思考流与世界书命中</Text>
                      <Button size="sm" variant="outline" onClick={() => setRunning((v) => !v)}>
                        {running ? '停止模拟' : '模拟思考中'}
                      </Button>
                    </Inline>
                    <DisclosureRow
                      icon={<Icon name="sparkle" size={14} />}
                      title={running ? '正在整理本轮记忆并检索世界书…' : '已命中 2 条世界书并完成润色'}
                      open={thoughtOpen}
                      expandable
                      expandOnRowClick
                      running={running}
                      onToggle={() => setThoughtOpen((v) => !v)}
                      collapsedContent={
                        <Text variant="caption" tone="tertiary">
                          · 耗时 1.4s
                        </Text>
                      }
                    >
                      <div style={{ padding: '6px 0 2px 22px' }}>
                        <TextShimmer active={running}>
                          <Text variant="secondary" tone="secondary">
                            保留「十点灯塔熄灭」设定，补充海雾与甲板钟声细节，避免破坏既有时间线。
                          </Text>
                        </TextShimmer>
                      </div>
                    </DisclosureRow>
                  </Stack>
                </Card>

                <Card padding="md">
                  <Timeline
                    label="本回合处理记录"
                    statusLabels={{ running: '进行中', succeeded: '已完成', failed: '失败', canceled: '已取消' }}
                    groups={[
                      {
                        key: 'turn-6',
                        heading: '第 6 回合',
                        items: [
                          { key: 't1', status: 'succeeded', title: '注入常驻世界书「渡口手记」', meta: ['+420 tokens'] },
                          { key: 't2', status: running ? 'running' : 'succeeded', title: '润色正文并校验人设一致性', meta: ['deepseek-reasoner'] },
                        ],
                      },
                    ]}
                  />
                </Card>
              </Stack>
            )}

            {view === 'context' && (
              <Card padding="md">
                <JsonTree
                  label="本轮请求上下文"
                  expandTopLevel
                  copyable
                  labels={jsonLabels}
                  data={{
                    session: 'linzhou-harbor-06',
                    preset: '叙事预设',
                    model: 'deepseek-reasoner',
                    worldbooks: ['渡口手记', '夜航班次'],
                    tokens: { prompt: 6420, completion: 380, reserve: 1200 },
                  }}
                />
              </Card>
            )}
          </div>

          <Card padding="md">
            <Stack gap={10}>
              <Inline justify="space-between">
                <Text variant="secondaryStrong">下一轮玩家行动草稿（InlineEditor + QuotePreview）</Text>
                {!editingDraft && (
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={<Icon name="edit" size={14} />}
                    onClick={() => {
                      setDraftInput(draft)
                      setEditingDraft(true)
                    }}
                  >
                    行内编辑
                  </Button>
                )}
              </Inline>
              {quoteVisible && (
                <QuotePreview
                  text={polishedReply}
                  summary={{
                    label: '引用 · 第 6 回合',
                    title: '林舟 · 润色版回复',
                    body: '夜航船要解缆了，再不走就赶不上。',
                  }}
                  removal={{ label: '移除引用', onRemove: () => setQuoteVisible(false) }}
                />
              )}
              {editingDraft ? (
                <InlineEditor
                  label="玩家行动草稿"
                  value={draftInput}
                  onChange={setDraftInput}
                  onSave={() => {
                    const next = draftInput.trim() || draft
                    setDraft(next)
                    setSentNote(`已暂存下一轮指令：${next}`)
                    setEditingDraft(false)
                  }}
                  onCancel={() => setEditingDraft(false)}
                />
              ) : (
                <Text variant="body" tone="secondary">
                  {draft}
                </Text>
              )}
              <Inline justify="space-between">
                <Text variant="caption" tone="tertiary">
                  {sentNote || (editingDraft ? 'Enter 暂存草稿 · Shift+Enter 换行 · Esc 取消' : '点击右上角「行内编辑」修改下一轮行动草稿')}
                </Text>
                {!quoteVisible && (
                  <Button size="sm" variant="ghost" onClick={() => setQuoteVisible(true)}>
                    恢复引用
                  </Button>
                )}
              </Inline>
            </Stack>
          </Card>

          <RiskConfirmation
            open={riskOpen}
            title="清空当前对话分支？"
            description="将删除第 6 回合及其后的润色记录，且无法撤销。"
            acknowledgeLabel="我已确认清空本预览分支（不影响真实存档）"
            cancelLabel="取消"
            closeLabel="关闭"
            confirmLabel="确认清空"
            acknowledged={riskAck}
            onAcknowledgedChange={setRiskAck}
            onCancel={() => setRiskOpen(false)}
            onConfirm={() => {
              setRiskOpen(false)
              setSentNote('已确认清空当前预览分支')
            }}
          />
        </Stack>
      </div>
    </div>
  )
}
