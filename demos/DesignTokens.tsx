import React from 'react'
import { Card, Grid, Stack, Text, tokens } from '@dsh-tavern/ui'

export default function DesignTokens() {
  return (
    <Stack gap={16}>
      <Text as="p">以下颜色引用独立主题的语义令牌，也可使用宿主适配器。</Text>
      <Grid gap={12} min={140}>
        {Object.entries(tokens.state).filter(([name]) => !['focusRing', 'onAccent'].includes(name)).map(([name, value]) => (
          <Card key={name} padding="sm">
            <div style={{ height: 40, borderRadius: 8, background: value }} />
            <Text as="div" variant="caption">{name}</Text>
            <Text as="code" variant="code">{value}</Text>
          </Card>
        ))}
      </Grid>
    </Stack>
  )
}
