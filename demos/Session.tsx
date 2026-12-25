import React, { useState } from 'react'
import {
  Badge,
  Button,
  Dialog,
  Dropdown,
  Inline,
  PanelHeader,
  Section,
  Select,
  SettingRow,
  Stack,
  StateDot,
  StatusBadge,
  Switch,
  Text,
} from '@dsh-tavern/ui'
import Scene from './Scene'
import { Features, Field } from './patterns'

export function SessionSettings() {
  const [name, set] = useState('你')
  const [stage, show] = useState(false)
  const [enabled, toggle] = useState(false)
  const [tools, update] = useState(['世界书', '人物卡', '记忆', '骰子'])
  const [model, choose] = useState('固定模型')
  const unavailable = model === '固定模型'
  const [preset, apply] = useState('不使用酒馆预设')
  const [count, amount] = useState('少量候选')

  return (
    <Stack gap={20} className="ex-page">
      <PanelHeader title="本局设置" description="林舟 · 夜航来信 · 仅影响当前会话">
        <Dropdown
          label="模板"
          size="sm"
          align="end"
          items={[{ id: 'story', label: '叙事 · 多项候选' }]}
          onSelect={() => {
            apply('叙事预设')
            amount('多项候选')
          }}
        />
      </PanelHeader>

      <div className="ex-session-layout">
        {/* Left live summary & opening quote preview card (collapses cleanly on mobile) */}
        <aside className="ex-session-aside">
          <div className="ex-quote-card">
            <div className="ex-quote-banner">
              <Scene index={1} />
              <span className="ex-quote-chip">开场白预览</span>
            </div>
            <div className="ex-quote-body">
              <Text variant="bodyStrong">林舟 · 夜航来信</Text>
              <p className="ex-quote-line">“{name || '你'}，还赶得上最后一班船。”</p>
              <div className="ex-quote-meta">
                <StatusBadge tone={unavailable ? 'warning' : 'success'}>
                  {unavailable ? '后台模型未就绪' : '模型已就绪'}
                </StatusBadge>
                <Badge tone="neutral">{tools.length} / 4 工具</Badge>
              </div>
            </div>
          </div>
        </aside>

        {/* Right official DSH R20 flat hairline settings groups */}
        <Stack gap={22} className="ex-session-main">
          <Section title="玩法与预设" variant="settings">
            <SettingRow title="玩家称呼" description="角色在开场白与对话中对你的称呼">
              <div style={{ width: 152 }}>
                <Field label="玩家称呼" value={name} save={set} />
              </div>
            </SettingRow>
            <SettingRow title="预设">
              <Select
                aria-label="本局预设"
                value={preset}
                onChange={apply}
                options={['不使用酒馆预设', '叙事预设']}
              />
            </SettingRow>
            <SettingRow title="候选项数量">
              <Select
                aria-label="候选项数量"
                value={count}
                onChange={amount}
                options={['少量候选', '多项候选', '关闭候选']}
              />
            </SettingRow>
            <SettingRow title="舞台画面" description={enabled ? '已开启立绘与场景背景' : '仅保留纯文字对话'}>
              <Button variant="outline" size="sm" onClick={() => show(true)}>
                打开舞台设置
              </Button>
            </SettingRow>
          </Section>

          <Section title="后台模型" variant="settings">
            <SettingRow
              title="后台模型"
              description={
                <Inline gap={4}>
                  <StateDot state={unavailable ? 'warning' : 'done'} />
                  {unavailable ? '当前不可用' : '跟随前台'}
                </Inline>
              }
            >
              <Select
                aria-label="本局后台模型"
                value={model}
                onChange={choose}
                options={['固定模型', '跟随前台模型']}
              />
            </SettingRow>
            <SettingRow title="后台推理强度" disabled={unavailable}>
              <Select disabled={unavailable} aria-label="后台推理强度" options={['模型默认', '高', '低']} />
            </SettingRow>
          </Section>

          <Features />

          <Section title="前台工具" variant="settings">
            <SettingRow title="启用工具" description="控制模型在当前会话中可调用的酒馆能力">
              <Badge>{tools.length} / 4</Badge>
              <Dropdown
                label="管理"
                size="sm"
                align="end"
                items={['世界书', '人物卡', '记忆', '骰子'].map((label) => ({ id: label, label }))}
                selectedIds={tools}
                closeOnSelect={false}
                onSelect={(id) =>
                  update((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
                }
              />
            </SettingRow>
          </Section>
        </Stack>
      </div>

      <Dialog open={stage} title="舞台设置" closeLabel="关闭" onClose={() => show(false)}>
        <Section title="画面与氛围" variant="plain">
          <SettingRow title="启用舞台" description="在对话上方展示角色立绘与场景">
            <Switch label="启用舞台" checked={enabled} onChange={toggle} />
          </SettingRow>
        </Section>
      </Dialog>
    </Stack>
  )
}

export default function Demo() {
  return (
    <div className="tavern-example">
      <div className="sheet">
        <SessionSettings />
      </div>
    </div>
  )
}
