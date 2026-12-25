import React, { useState } from 'react'
import { Alert, Button, Dialog, Inline, Stack } from '@dsh-tavern/ui'

export default function ConfirmDialog() {
  const [open, setOpen] = useState(false)
  const [deleted, setDeleted] = useState(false)
  return (
    <div className="dialog-demo">
      <Stack gap={12}>
        <Inline>
          <Button variant="outline" danger disabled={deleted} onClick={() => setOpen(true)}>
            删除世界书
          </Button>
          {deleted && (
            <Button variant="outline" size="sm" onClick={() => setDeleted(false)}>
              恢复示例
            </Button>
          )}
        </Inline>
        {deleted && <Alert tone="warning">已从本次预览中移除「渡口手记」。</Alert>}
      </Stack>
      <Dialog
        tone="warning"
        title="删除「渡口手记」？"
        description="删除后该世界书及其 5 个条目将从当前存档中移除，操作无法撤销。"
        open={open}
        closeLabel="关闭"
        onClose={() => setOpen(false)}
        footer={
          <Inline>
            <Button onClick={() => setOpen(false)}>取消</Button>
            <Button
              variant="outline"
              danger
              onClick={() => {
                setDeleted(true)
                setOpen(false)
              }}
            >
              确认删除
            </Button>
          </Inline>
        }
      />
    </div>
  )
}
