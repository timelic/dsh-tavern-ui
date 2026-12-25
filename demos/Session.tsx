import React from 'react'
import { useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  Dropdown,
  Dialog,
  Inline,
  PanelHeader,
  StateDot,
  Section,
  Select,
  SettingRow,
  Stack,
  Switch,
} from '@dsh-tavern/ui'
import { Features, Field } from './patterns'
export function SessionSettings() {
  const [name, set] = useState('你'),
    [stage, show] = useState(false),
    [enabled, toggle] = useState(false)
  const [tools, update] = useState(['世界书', '人物卡', '记忆', '骰子'])
  const [model, choose] = useState('固定模型')
  const unavailable = model === '固定模型'
  const [preset, apply] = useState('不使用酒馆预设'),
    [count, amount] = useState('少量候选')
  return (
    <Stack gap={20} className="drawer">
      <PanelHeader title="本局设置" description="仅在本次预览中生效">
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
      <Section title="玩法">
        <SettingRow title="玩家称呼">
          <div style={{ width: 148 }}>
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
      </Section>
      <Alert>开场预览　“{name || '你'}，还赶得上最后一班船。”</Alert>
      <Section title="舞台">
        <SettingRow title="舞台设置" description={enabled ? '已开启' : '未开启'}>
          <Button variant="outline" size="sm" onClick={() => show(true)}>
            打开舞台设置
          </Button>
        </SettingRow>
      </Section>
      <Dialog open={stage} title="舞台设置" closeLabel="关闭" onClose={() => show(false)}>
        <Section title="画面与氛围" variant="plain">
          <SettingRow title="启用舞台" description="在对话上方展示角色立绘与场景">
            <Switch label="启用舞台" checked={enabled} onChange={toggle} />
          </SettingRow>
        </Section>
      </Dialog>
      <Section title="模型">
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
      <Section title="前台工具">
        <SettingRow title="启用工具">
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
