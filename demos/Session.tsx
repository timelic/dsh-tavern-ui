import React, { useState } from 'react'
import { Section, Select, SettingRow, Stack, Switch } from '@dsh-tavern/ui'

export default function Session() {
  const [model, setModel] = useState('default')
  const [enabled, setEnabled] = useState(true)
  return <Stack gap={16}><Section title="本局设置" variant="settings">
    <SettingRow title="后台模型" description="选择本局使用的模型">
      <Select label="后台模型" value={model} onValueChange={setModel} options={[{value:'default',label:'跟随前台'}, {value:'custom',label:'独立模型'}]} />
    </SettingRow>
    <SettingRow title="自动保存" description="保留本局设置"><Switch label="自动保存" checked={enabled} onChange={setEnabled} /></SettingRow>
  </Section></Stack>
}
