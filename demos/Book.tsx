import React, { useState } from 'react'
import { EmptyState, InlineEdit, ListItem, MasterDetail, Stack, SubpageHeader, Text } from '@dsh-tavern/ui'

const entries = ['灯塔守则', '渡口时刻表', '雪山电台']
export default function Book() {
  const [selected, setSelected] = useState('灯塔守则')
  const [title, setTitle] = useState('灯塔守则')
  return <MasterDetail hasDetail={Boolean(selected)} master={<Stack gap={4}>{entries.map(entry => <ListItem key={entry} title={entry} selected={selected === entry} onClick={() => {setSelected(entry); setTitle(entry)}} />)}</Stack>}
    detail={selected ? <Stack gap={16}><SubpageHeader parent="世界书" title="条目详情" onBack={() => setSelected('')} /><InlineEdit label="条目名称" value={title} onCommit={setTitle} /><Text>编辑名称后按回车保存。</Text></Stack> : undefined}
    emptyDetail={<EmptyState title="选择条目" />} />
}
