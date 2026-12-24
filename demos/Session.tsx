import React from 'react'
import { useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Dialog,
  Inline,
  PanelHeader,
  Popover,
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
  const [model, choose] = useState('tavern-e2e: fixed（当前不可用）')
  const [preset, apply] = useState('不使用酒馆预设'),
    [count, amount] = useState('少量候选')
  return (
    <Stack gap={20} className="drawer">
      <PanelHeader title="本局设置" description="只影响这一局，改动自动保存">
        <Popover label="模板">
          <Stack>
            应用示例模板
            <Button
              variant="outline"
              onClick={() => {
                apply('叙事预设')
                amount('多项候选')
              }}
            >
              叙事 · 多项候选
            </Button>
          </Stack>
        </Popover>
      </PanelHeader>
      <Section title="玩法">
        <SettingRow title="玩家称呼">
          <div style={{ width: 148 }}>
            <Field label="玩家称呼" value={name} save={set} />
          </div>
        </SettingRow>
        <SettingRow title="预设">
          <Select aria-label="本局预设" value={preset} onChange={(e) => apply(e.target.value)}>
            <option>不使用酒馆预设</option>
            <option>叙事预设</option>
          </Select>
        </SettingRow>
        <SettingRow title="候选项数量">
          <Select aria-label="候选项数量" value={count} onChange={(e) => amount(e.target.value)}>
            <option>少量候选</option>
            <option>多项候选</option>
            <option>关闭候选</option>
          </Select>
        </SettingRow>
      </Section>
      <Alert>开场预览　“{name || '你'}，还赶得上最后一班船。”</Alert>
      <Section title="舞台">
        <SettingRow title="舞台设置" description={enabled ? '已开启' : '未开启'}>
          <Button size="sm" onClick={() => show(true)}>
            打开舞台设置
          </Button>
        </SettingRow>
      </Section>
      <Dialog open={stage} title="舞台设置" closeLabel="关闭" onClose={() => show(false)}>
        <SettingRow title="启用舞台">
          <Switch label="启用舞台" checked={enabled} onChange={toggle} />
        </SettingRow>
      </Dialog>
      <Section title="模型">
        <SettingRow title="后台模型">
          <Select aria-label="本局后台模型" value={model} onChange={(e) => choose(e.target.value)}>
            <option>tavern-e2e: fixed（当前不可用）</option>
            <option>跟随前台模型</option>
          </Select>
        </SettingRow>
        <SettingRow title="后台推理强度">
          <Select disabled={model.includes('不可用')} aria-label="后台推理强度">
            <option>模型默认</option>
            <option>高</option>
            <option>低</option>
          </Select>
        </SettingRow>
      </Section>
      <Features />
      <Section title="前台工具">
        <SettingRow title="启用工具">
          <Badge>{tools.length} / 4</Badge>
          <Popover label="管理">
            <Stack>
              {['世界书', '人物卡', '记忆', '骰子'].map((x) => (
                <Inline key={x}>
                  <Checkbox
                    label={x}
                    checked={tools.includes(x)}
                    onChange={(on) => update(on ? [...tools, x] : tools.filter((k) => k !== x))}
                  />
                  {x}
                </Inline>
              ))}
            </Stack>
          </Popover>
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
