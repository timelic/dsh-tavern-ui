import React from 'react'
import { useState, type ComponentType } from 'react'
import * as glyphs from '@dsh-tavern/ui/icons'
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
          'import { ' + name + ' } from "@dsh-tavern/ui/icons"\n\n<' + name + ' size={' + size + '} />',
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
        <UI.Select
          aria-label="图标大小"
          value={String(size)}
          onChange={(id) => resize(Number(id))}
          options={[16, 20, 24, 32].map((n) => ({ id: String(n), label: n + ' px' }))}
        />
      </div>
      <small className="notice" role="status">
        {msg || found.length + ' 个图标 · 点击复制 JSX'}
      </small>
      {[true, false].map((local) => {
        const list = found.filter((i) => !!i.keywords === local)
        return list.length ? (
          <section key={String(local)}>
            <h3>{local ? '常用图标' : '全部图标'}</h3>
            <div className="icons">
              {list.map((i) => (
                <button
                  key={i.name}
                  title={i.name}
                  onClick={async () => {
                    const code = i.code(size)
                    notice((await UI.writeClipboard(code)) ? '已复制 ' + i.name : code)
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
