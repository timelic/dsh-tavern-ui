import React, { useState } from 'react'
import { Button, Dialog, Inline, Input } from '@dsh-tavern/ui'
export default function Edit() {
  const [name, save] = useState('林舟'),
    [draft, set] = useState(name),
    [open, show] = useState(false)
  function confirm() {
    if (!draft.trim()) return
    save(draft.trim())
    show(false)
  }
  return (
    <div className="dialog-demo">
      <Inline>
        <span>{name}</span>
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
            <Button variant="primary" disabled={!draft.trim()} onClick={confirm}>
              确认
            </Button>
          </Inline>
        }
      >
        <Input
          data-modal-autofocus
          aria-label="称呼"
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing && event.keyCode !== 229) confirm()
          }}
          value={draft}
          onChange={(e) => set(e.target.value)}
        />
      </Dialog>
    </div>
  )
}
