import React, { useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  Dialog,
  Divider,
  Dropdown,
  EmptyState,
  Grid,
  Icon,
  Inline,
  PanelHeader,
  Popover,
  Stack,
  Switch,
  Text,
  writeClipboard,
} from '@dsh-tavern/ui'
import Scene from './Scene'
import { cards } from './fixtures'
import { Toolbar } from './patterns'

function flip(list: string[], item: string) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
}

export function CardPicker() {
  const [query, search] = useState('')
  const [order, sort] = useState('自动')
  const [stars, star] = useState<string[]>(['林舟 · 夜航来信'])
  const [tags, filter] = useState<string[]>([])
  const [all, matchAll] = useState(false)
  const [multi, mode] = useState(false)
  const [picked, pick] = useState<string[]>([])
  const [cols, resize] = useState(4)
  const [notice, show] = useState('')
  const [player, play] = useState('')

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
    <Stack gap={16} className="ex-page">
      <PanelHeader title="选择人物卡" badge={<Badge tone="neutral">{list.length} 张</Badge>}>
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
      </PanelHeader>

      <Toolbar label="搜索人物卡" value={query} onChange={search}>
        <div className="columns stepper-pill" role="group" aria-label="每行列数">
          <button
            type="button"
            className="stepper-btn"
            disabled={cols <= 2}
            aria-label="每行少一张"
            onClick={() => resize(cols - 1)}
          >
            −
          </button>
          <span className="col-count">{cols}</span>
          <button
            type="button"
            className="stepper-btn"
            disabled={cols >= 6}
            aria-label="每行多一张"
            onClick={() => resize(cols + 1)}
          >
            +
          </button>
        </div>
        <Popover
          label={'标签' + (tags.length ? ' · ' + tags.length : '')}
          title="筛选标签"
          size="sm"
          align="end"
          footer={
            tags.length || all ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  filter([])
                  matchAll(false)
                }}
              >
                清空筛选
              </Button>
            ) : undefined
          }
        >
          <Stack gap={8} style={{ minWidth: 180 }}>
            {['日常', '冒险', '海岸', '旅行'].map((tag) => (
              <Inline key={tag}>
                <Checkbox label={tag} checked={tags.includes(tag)} onChange={() => filter(flip(tags, tag))} />
              </Inline>
            ))}
            <Divider />
            <Inline>
              <Switch label="同时满足" checked={all} onChange={matchAll} />
              同时满足
            </Inline>
          </Stack>
        </Popover>
        <Dropdown
          label={'排序 · ' + order}
          size="sm"
          align="end"
          items={['自动', '倒序', '按名称', '收藏优先'].map((label) => ({ id: label, label }))}
          selectedId={order}
          onSelect={sort}
        />
        <Button
          size="sm"
          variant={multi ? 'primary' : 'outline'}
          onClick={() => {
            mode(!multi)
            pick([])
          }}
        >
          {multi ? '退出多选' : '多选'}
        </Button>
      </Toolbar>

      {multi && (
        <div className="ex-bulk-bar">
          <Text variant="secondaryStrong" tabular>
            已选 {picked.length} 张
          </Text>
          <Inline gap={6}>
            <Button variant="outline" size="sm" onClick={() => pick(list.map((c) => c.name))}>
              全选当前结果
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!picked.length}
              onClick={() => star([...new Set([...stars, ...picked])])}
            >
              批量收藏
            </Button>
          </Inline>
        </div>
      )}

      {notice && <Alert>{notice}</Alert>}

      {!list.length ? (
        <EmptyState
          title="没有匹配的人物卡"
          status="empty"
          action={
            <Button
              variant="outline"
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
            const { name, tags: cardTags } = card
            const starred = stars.includes(name)
            return (
              <Card
                as="article"
                padding="none"
                key={name}
                className={'ex-card' + (picked.includes(name) ? ' chosen' : '')}
              >
                <div className="ex-card-media">
                  <button
                    className="cover ex-card-cover"
                    aria-label={name}
                    aria-pressed={multi ? picked.includes(name) : undefined}
                    onClick={() => (multi ? pick(flip(picked, name)) : play(name))}
                  >
                    <span className="poster ex-poster" aria-hidden>
                      <Scene index={cards.indexOf(card)} />
                    </span>
                    <span className="ex-card-copy">
                      <span className="ex-card-title">{name}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="ex-star-overlay"
                    aria-label={'收藏 ' + name}
                    aria-pressed={starred}
                    onClick={() => star(flip(stars, name))}
                  >
                    {starred ? '★' : '☆'}
                  </button>
                </div>
                <div className="ex-card-foot">
                  <span className="ex-card-tags">{cardTags.join(' · ')}</span>
                  <Dropdown
                    label="更多"
                    variant="ghost"
                    size="sm"
                    align="end"
                    items={[
                      { id: 'tags', label: '查看标签' },
                      { id: 'copy', label: '复制名称', icon: <Icon name="copy" /> },
                    ]}
                    onSelect={async (id) => {
                      if (id === 'tags') show(name + ' · ' + cardTags.join('、'))
                      else show((await writeClipboard(name)) ? '已复制 · ' + name : '请手动复制 · ' + name)
                    }}
                  />
                </div>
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
