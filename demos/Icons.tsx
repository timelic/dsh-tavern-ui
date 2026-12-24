import React from 'react'
import { useState, type ComponentType } from 'react'
import * as glyphs from '@seekbuddy/dsh-ui/icons'
import * as UI from '@dsh-tavern/ui'
const aliases = [
  '搜索',
  '添加 新建',
  '完成 确认',
  '关闭',
  '设置',
  '向下',
  '编辑',
  '复制',
  '刷新',
  '删除',
  '警告',
]
const icons = [
  ...UI.iconNames.map((name, i) => ({
    name,
    keywords: aliases[i],
    draw: (size: number) => <UI.Icon name={name} size={size} />,
    code: (size: number) => '<Icon name="' + name + '" size={' + size + '} />',
  })),
  ...Object.entries(glyphs)
    .filter(([k]) => /^Icon[A-Z]/.test(k))
    .map(([name, glyph]) => {
      const Glyph = glyph as ComponentType<{ size: number }>
      return {
        name,
        keywords: '',
        draw: (size: number) => <Glyph size={size} />,
        code: (size: number) =>
          'import { ' + name + ' } from "@seekbuddy/dsh-ui/icons"\n\n<' + name + ' size={' + size + '} />',
      }
    }),
]
export default function Icons() {
  const [query, set] = useState(''),
    [size, resize] = useState(24),
    [msg, notice] = useState('')
  const found = icons.filter((i) =>
    (i.name + ' ' + i.keywords).toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <div className="tavern-icons">
      <div className="tools">
        <UI.SearchInput
          label="搜索图标"
          value={query}
          onChange={(e) => {
            set(e.target.value)
            notice('')
          }}
        />
        <UI.Select aria-label="图标大小" value={size} onChange={(e) => resize(+e.target.value)}>
          {[16, 20, 24, 32].map((n) => (
            <option key={n} value={n}>
              {n} px
            </option>
          ))}
        </UI.Select>
      </div>
      <small className="notice" role="status">
        {msg || found.length + ' 个图标 · 点击复制 JSX'}
      </small>
      {[true, false].map((local) => {
        const list = found.filter((i) => !!i.keywords === local)
        return list.length ? (
          <section key={String(local)}>
            <h3>{local ? '酒馆常用 · @dsh-tavern/ui' : 'Seekbuddy · @seekbuddy/dsh-ui/icons'}</h3>
            <div className="icons">
              {list.map((i) => (
                <button
                  key={i.name}
                  title={i.name}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(i.code(size))
                      notice('已复制 ' + i.name)
                    } catch {
                      notice(i.code(size))
                    }
                  }}
                >
                  {i.draw(size)}
                  <span>{i.name.replace(/^Icon/, '')}</span>
                </button>
              ))}
            </div>
          </section>
        ) : null
      })}
    </div>
  )
}
