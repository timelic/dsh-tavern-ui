import React from 'react'
import { Button, Combobox, Dialog, Field, Stack } from '@dsh-tavern/ui'

export default function NestedDialog() {
  const [open, setOpen] = React.useState(false)
  const [preset, setPreset] = React.useState('lighthouse')

  return (
    <div className="dialog-demo">
      <Button variant="outline" onClick={() => setOpen(true)}>
        打开嵌套浮层弹窗
      </Button>
      <Dialog
        open={open}
        title="快速切换预设"
        closeLabel="关闭"
        onClose={() => setOpen(false)}
      >
        <Stack gap={12}>
          <Field
            label="目标预设"
            description="展开下拉后按第一次 Esc 仅关闭下拉，再按一次才关闭弹窗。"
          >
            <Combobox
              label="目标预设"
              value={preset}
              onValueChange={setPreset}
              options={[
                { value: 'lighthouse', label: '灯塔慢叙事预设' },
                { value: 'station', label: '雪山气象站预设' },
              ]}
            />
          </Field>
        </Stack>
      </Dialog>
    </div>
  )
}
