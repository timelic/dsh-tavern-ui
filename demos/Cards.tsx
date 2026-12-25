import React, { useState } from 'react'
import { Badge, Card, Grid, SearchInput, Stack, Text } from '@dsh-tavern/ui'
import { cards } from './fixtures'

export default function Cards() {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState('')
  return <Stack gap={16}>
    <SearchInput label="搜索人物卡" placeholder="搜索人物卡" value={query} onChange={(event) => setQuery(event.target.value)} />
    <Grid gap={12} min={180}>{cards.filter(card => card.name.includes(query)).map(card => <Card key={card.name} padding="md">
      <Stack gap={8}><Text as="strong">{card.name}</Text><div>{card.tags.map(tag => <Badge key={tag}>{tag}</Badge>)}</div>
        <button type="button" aria-pressed={selected === card.name} onClick={() => setSelected(card.name)}>{selected === card.name ? '已选择' : '选择'}</button>
      </Stack>
    </Card>)}</Grid>
  </Stack>
}
