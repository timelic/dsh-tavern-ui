import React from 'react'
import { useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  Dialog,
  EmptyState,
  Grid,
  Icon,
  Inline,
  Popover,
  Dropdown,
  writeClipboard,
  Stack,
  Switch,
} from '@dsh-tavern/ui'
import Scene from './Scene'
import { cards } from './fixtures'
import { Toolbar } from './patterns'

function flip(list: string[], item: string) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
}
export function CardPicker() {
  const [query, search] = useState(''),
    [order, sort] = useState('自动')
  const [stars, star] = useState<string[]>([]),
    [tags, filter] = useState<string[]>([])
  const [all, matchAll] = useState(false),
    [multi, mode] = useState(false),
    [picked, pick] = useState<string[]>([])
  const [cols, resize] = useState(4),
    [notice, show] = useState(''),
    [player, play] = useState('')
  const list = cards.filter(
    (c) =>
      c.name.includes(query.trim()) &&
      (!tags.length || tags[all ? 'every' : 'some']((tag) => c.tags.includes(tag))),
  )
  if (order === '收藏优先')
    list.sort((a, b) => Number(stars.includes(b.name)) - Number(stars.includes(a.name)))
  if (order === '按名称') list.sort((a, b) => a.name.localeCompare(b.name, 'zh'))
  if (order === '倒序') list.reverse()
  return (
    <Stack gap={16}>
      <Inline>
        <strong className="picker-title">选择人物卡 · 开始游玩</strong>
        <Badge>{list.length} 张</Badge>
        <Inline>
          {['导入人物卡', '导入存档'].map((x, i) => (
            <Button
              key={x}
              variant={i ? 'outline' : 'primary'}
              size="sm"
              onClick={() => show(x + ' · 样板不读取本机文件')}
            >
              {x}
            </Button>
          ))}
        </Inline>
      </Inline>
      <Toolbar label="搜索人物卡" value={query} onChange={search}>
        <Inline className="columns" gap={4}>
          <Button size="sm" disabled={cols <= 2} aria-label="每行少一张" onClick={() => resize(cols - 1)}>
            −
          </Button>
          {cols}
          <Button size="sm" disabled={cols >= 6} aria-label="每行多一张" onClick={() => resize(cols + 1)}>
            +
          </Button>
        </Inline>
        <Popover label={'标签' + (tags.length ? ' · ' + tags.length : '')}>
          <Stack>
            {['日常', '冒险', '海岸', '旅行'].map((tag) => (
              <Inline key={tag}>
                <Checkbox label={tag} checked={tags.includes(tag)} onChange={() => filter(flip(tags, tag))} />
              </Inline>
            ))}
            <Inline>
              <Switch label="同时满足" checked={all} onChange={matchAll} />
              同时满足
            </Inline>
          </Stack>
        </Popover>
        <Dropdown
          label={'排序 · ' + order}
          items={['自动', '倒序', '按名称', '收藏优先'].map((label) => ({ id: label, label }))}
          selectedId={order}
          onSelect={sort}
        />
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            mode(!multi)
            pick([])
          }}
        >
          {multi ? '退出多选' : '多选'}
        </Button>
      </Toolbar>
      {multi && (
        <Inline>
          已选 {picked.length} 张<Button onClick={() => pick(list.map((c) => c.name))}>全选当前结果</Button>
          <Button disabled={!picked.length} onClick={() => star([...new Set([...stars, ...picked])])}>
            批量收藏
          </Button>
        </Inline>
      )}
      {notice && <Alert>{notice}</Alert>}
      {!list.length ? (
        <EmptyState
          title="没有匹配的人物卡"
          status="empty"
          action={
            <Button
              onClick={() => {
                filter([])
                search('')
              }}
            >
              重置筛选
            </Button>
          }
        />
      ) : (
        <Grid
          style={
            {
              '--columns': cols,
              gridTemplateColumns: 'repeat(var(--count,var(--columns)), minmax(0,1fr))',
            } as React.CSSProperties
          }
          className="cards"
        >
          {list.map((card) => {
            const { name, tags } = card
            return (
              <Card
                as="article"
                padding="sm"
                key={name}
                className={picked.includes(name) ? 'chosen' : undefined}
              >
                <button
                  className="cover"
                  aria-label={name}
                  aria-pressed={multi ? picked.includes(name) : undefined}
                  onClick={() => (multi ? pick(flip(picked, name)) : play(name))}
                >
                  <span className="poster" aria-hidden>
                    <Scene index={cards.indexOf(card)} />
                  </span>
                  {name}
                  <small>{tags.join(' · ')}</small>
                </button>
                <Inline gap={4}>
                  <Button
                    size="sm"
                    aria-label={'收藏 ' + name}
                    aria-pressed={stars.includes(name)}
                    onClick={() => star(flip(stars, name))}
                  >
                    {stars.includes(name) ? '★' : '☆'}
                  </Button>
                  <Dropdown
                    label="更多"
                    align="end"
                    items={[
                      { id: 'tags', label: '查看标签' },
                      { id: 'copy', label: '复制名称', icon: <Icon name="copy" /> },
                    ]}
                    onSelect={async (id) => {
                      if (id === 'tags') show(name + ' · ' + tags.join('、'))
                      else show((await writeClipboard(name)) ? '已复制 · ' + name : '请手动复制 · ' + name)
                    }}
                  />
                </Inline>
              </Card>
            )
          })}
        </Grid>
      )}
      <Dialog open={!!player} title={player} closeLabel="关闭" onClose={() => play('')}>
        已选择人物卡。预览到此为止，不会创建真实会话。
      </Dialog>
    </Stack>
  )
}

export default function Demo() {
  return (
    <div className="tavern-example">
      <div className="sheet">
        <CardPicker />
      </div>
    </div>
  )
}
