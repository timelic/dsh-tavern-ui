import React, { useState } from 'react'
import { Button, Card, Inline, Stack, Text, Textarea } from '@dsh-tavern/ui'

export default function Dialogue() {
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState(['雨落在灯塔的窗沿，远处传来渡轮的汽笛声。'])
  return <Stack gap={16}>
    {messages.map((message, index) => <Card key={index} padding="md"><Text as="p">{message}</Text></Card>)}
    <Textarea aria-label="输入对话" value={draft} onChange={event => setDraft(event.target.value)} placeholder="写下回复…" />
    <Inline><Button variant="primary" disabled={!draft.trim()} onClick={() => {setMessages([...messages, draft.trim()]); setDraft('')}}>发送</Button></Inline>
  </Stack>
}
