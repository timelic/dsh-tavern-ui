import React, { useState } from 'react'
import { Button, Dialog, Inline, Input } from '@dsh-tavern/ui'
export default function Edit() {
  const [name, save] = useState('林舟'),
    [draft, set] = useState(name),
    [open, show] = useState(false)
  return (
    <div style={{ padding: 24 }}>
      <Inline>
        {name}
        <Button
          variant="outline"
          onClick={() => {
            set(name)
            show(true)
          }}
        >
          修改称呼
        </Button>
      </Inline>
      <Dialog
        title="本局称呼"
        open={open}
        closeLabel="关闭"
        onClose={() => show(false)}
        footer={
          <Inline>
            <Button onClick={() => show(false)}>取消</Button>
            <Button
              variant="primary"
              disabled={!draft.trim()}
              onClick={() => {
                save(draft.trim())
                show(false)
              }}
            >
              确认
            </Button>
          </Inline>
        }
      >
        <Input aria-label="称呼" value={draft} onChange={(e) => set(e.target.value)} />
      </Dialog>
    </div>
  )
}
