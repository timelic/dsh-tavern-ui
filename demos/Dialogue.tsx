import React, { useState } from 'react'
import {
  Button,
  ConnectionIndicator,
  DisclosureRow,
  Icon,
  Inline,
  InlineEditor,
  QuotePreview,
  ReferenceChip,
  RiskConfirmation,
  SegmentedTabs,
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
  const [conn, setConn] = useState<ConnectionIndicatorState | undefined>(undefined)
  const [inspectTab, setInspectTab] = useState<'polish' | 'timeline' | 'context'>('polish')
  const [thoughtOpen, setThoughtOpen] = useState(false)
  const [running, setRunning] = useState(false)
  const [quoteVisible, setQuoteVisible] = useState(true)
  const [editingDraft, setEditingDraft] = useState(false)
  const [draft, setDraft] = useState('追上林舟，询问周五夜航客轮是否经过北岸旧码头')
  const [draftInput, setDraftInput] = useState(draft)
  const [statusLine, setStatusLine] = useState('')
  const [riskOpen, setRiskOpen] = useState(false)
  const [riskAck, setRiskAck] = useState(false)
  const copy = useClipboardCopy(polishedReply)

  return (
    <div className="tavern-example">
      <div className="sheet">
        <div className="ex-chat-shell">
          {/* Quiet native DSH conversation header */}
          <header className="ex-chat-head">
            <div className="ex-chat-title">
              <Text variant="heading">林舟 · 夜航来信</Text>
              <Text variant="caption" tone="tertiary">
                第 6 回合 · 叙事预设
              </Text>
            </div>
            <Inline gap={6}>
              <ConnectionIndicator
                state={conn}
                disconnectedLabel="连接断开，点击重连"
                connectingLabel="重连中"
                recoveredLabel="已恢复连接"
                reconnectActionLabel="重连会话"
                restartActionLabel="重试连接"
                onReconnect={() => {
                  setConn('connecting')
                  window.setTimeout(() => {
                    setConn('recovered')
                    window.setTimeout(() => setConn(undefined), 1500)
                  }, 700)
                }}
              />
              {!conn && (
                <Button size="sm" variant="ghost" onClick={() => setConn('disconnected')}>
                  模拟断线
                </Button>
              )}
              <Button size="sm" variant="outline" onClick={copy.copy}>
                {copy.state === 'copied' ? '已复制' : '复制回复'}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                danger
                onClick={() => {
                  setRiskAck(false)
                  setRiskOpen(true)
                }}
              >
                清空分支
              </Button>
            </Inline>
          </header>

          {/* Natural DSH chat flow */}
          <div className="ex-chat-stream">
            <div className="ex-chat-user-row">
              <UserMessageBubble className="ex-chat-user-bubble">
                <UserTextRun text="结合 " />
                <ReferenceChip appearance="file" label="渡口手记.json" title="查看渡口手记" />
                <UserTextRun text=" 与 " />
                <ReferenceChip appearance="skill" label="慢节奏叙事" title="查看叙事预设" />
                <UserTextRun text="，润色林舟在防波堤催促登船的这一段。" />
              </UserMessageBubble>
            </div>

            <div className="ex-chat-assistant">
              <DisclosureRow
                icon={<Icon name="sparkle" size={14} />}
                title={running ? '正在整理本轮记忆并检索世界书…' : '已参考 2 条世界书 · 思考 1.4s'}
                open={thoughtOpen}
                expandable
                expandOnRowClick
                running={running}
                onToggle={() => setThoughtOpen((v) => !v)}
                headerAccessory={
                  <Button size="sm" variant="ghost" onClick={() => setRunning((v) => !v)}>
                    {running ? '停止' : '演示思考态'}
                  </Button>
                }
              >
                <div className="ex-thought-body">
                  <TextShimmer active={running}>
                    <Text variant="secondary" tone="tertiary">
                      命中「防波堤灯塔十点熄灭」与「周五夜航客轮」设定；保留角色克制语气，补充海雾与甲板钟声的层次。
                    </Text>
                  </TextShimmer>
                </div>
              </DisclosureRow>

              <div className="ex-assistant-prose">
                <MarkdownText text={polishedReply} labels={mdLabels} />
              </div>

              {/* Quiet, focused turn inspector below the reply */}
              <div className="ex-inspector">
                <SegmentedTabs
                  label="本轮详情"
                  size="sm"
                  value={inspectTab}
                  onChange={setInspectTab}
                  items={[
                    { value: 'polish', label: '润色对比', id: 'dlg-polish', panelId: 'dlg-panel' },
                    { value: 'timeline', label: '处理记录', id: 'dlg-timeline', panelId: 'dlg-panel' },
                    { value: 'context', label: '上下文快照', id: 'dlg-context', panelId: 'dlg-panel' },
                  ]}
                />

                <div id="dlg-panel" className="ex-inspector-body">
                  {inspectTab === 'polish' && (
                    <DiffBlock
                      labels={diffLabels}
                      diffs={[{ path: '第 6 回合 · 润色对比.md', oldText: originalReply, newText: polishedReply }]}
                    />
                  )}
                  {inspectTab === 'timeline' && (
                    <div className="ex-inspector-card">
                      <Timeline
                        label="本回合处理记录"
                        statusLabels={{ running: '进行中', succeeded: '已完成', failed: '失败', canceled: '已取消' }}
                        groups={[
                          {
                            key: 'turn-6',
                            heading: '第 6 回合',
                            items: [
                              { key: 't1', status: 'succeeded', title: '注入常驻世界书「渡口手记」', meta: ['+420 tokens'] },
                              {
                                key: 't2',
                                status: running ? 'running' : 'succeeded',
                                title: '润色正文并校验人设一致性',
                                meta: ['deepseek-reasoner'],
                              },
                            ],
                          },
                        ]}
                      />
                    </div>
                  )}
                  {inspectTab === 'context' && (
                    <div className="ex-inspector-card">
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
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom DSH-style composer dock */}
          <div className="ex-composer">
            {quoteVisible && (
              <QuotePreview
                text={polishedReply}
                summary={{
                  label: '引用 · 第 6 回合',
                  title: '林舟 · 夜航来信',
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
                  setStatusLine('已更新行动草稿')
                  setEditingDraft(false)
                }}
                onCancel={() => setEditingDraft(false)}
              />
            ) : (
              <div className="ex-composer-draft">{draft}</div>
            )}

            <div className="ex-composer-bar">
              <Text variant="caption" tone="tertiary">
                {statusLine || (editingDraft ? 'Enter 暂存 · Shift+Enter 换行 · Esc 取消' : '下一轮行动草稿')}
              </Text>
              <Inline gap={6}>
                {!quoteVisible && (
                  <Button size="sm" variant="ghost" onClick={() => setQuoteVisible(true)}>
                    恢复引用
                  </Button>
                )}
                {!editingDraft && (
                  <Button
                    size="sm"
                    variant="outline"
                    icon={<Icon name="edit" size={14} />}
                    onClick={() => {
                      setDraftInput(draft)
                      setEditingDraft(true)
                    }}
                  >
                    编辑草稿
                  </Button>
                )}
              </Inline>
            </div>
          </div>
        </div>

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
            setStatusLine('已清空当前预览分支')
          }}
        />
      </div>
    </div>
  )
}
