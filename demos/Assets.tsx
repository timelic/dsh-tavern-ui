import React, { useState } from 'react'
import { Badge, Card, FilterBar, Grid, SearchInput, Stack, Text } from '@dsh-tavern/ui'

const assets = ['雨夜灯塔', '海岸渡口', '雪山电台', '山间书店']
export default function Assets() {
  const [query, setQuery] = useState('')
  return <Stack gap={16}><FilterBar search={<SearchInput label="搜索素材" value={query} onChange={event => setQuery(event.target.value)} />} />
    <Grid min={160} gap={12}>{assets.filter(name => name.includes(query)).map(name => <Card key={name} padding="md"><Stack gap={8}><Text as="strong">{name}</Text><Badge tone="accent">场景</Badge></Stack></Card>)}</Grid>
  </Stack>
}
