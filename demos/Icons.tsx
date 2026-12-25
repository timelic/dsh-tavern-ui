import React from 'react'
import { useState, type ComponentType } from 'react'
import * as glyphs from '@dsh-tavern/ui/icons'
import * as UI from '@dsh-tavern/ui'
const aliases: Record<UI.IconName, string> = {
  search: '搜索 查找',
  plus: '添加 新建',
  check: '完成 确认 勾选',
  close: '关闭 取消',
  settings: '设置',
  down: '向下 展开',
  up: '向上 收起',
  left: '向左 返回',
  right: '向右 前进 跳转',
  edit: '编辑 修改',
  copy: '复制',
  refresh: '刷新 重试',
  trash: '删除',
  warning: '警告 错误',
  sparkle: '思考 灵感 AI 星光',
  book: '世界书 文档 条目',
  upload: '上传 导入',
  download: '下载 获取 导入',
  more: '更多 菜单 省略号',
  play: '开始 播放 游玩',
  sliders: '变量 筛选 调节 滑块',
  checklist: '多选 清单 批量',
  drag: '拖拽 排序 握把',
  eye: '查看 预览 可见',
}
const terms: Record<string, string> = {
  arrow: '箭头',
  chevron: '箭头',
  left: '向左 返回',
  right: '向右 前进',
  up: '向上',
  down: '向下',
  download: '下载',
  upload: '上传',
  file: '文件',
  folder: '文件夹',
  clock: '时间',
  dark: '暗色',
  light: '亮色',
  eye: '查看 可见',
  lock: '锁定',
  link: '链接',
  image: '图片',
  star: '收藏',
  user: '用户',
  code: '代码',
  message: '消息',
  menu: '菜单',
  send: '发送',
  check: '勾选',
  plus: '添加',
  search: '搜索',
  trash: '删除',
  settings: '设置',
  copy: '复制',
  edit: '编辑',
  close: '关闭',
  warning: '警告',
  refresh: '刷新',
  outline: '描边',
  fill: '填充',
  medium: '中等',
  regular: '常规',
}
const icons = [
  ...UI.iconNames.map((name) => ({
    name,
    common: true,
    keywords: aliases[name],
    draw: (size: number) => <UI.Icon name={name} size={size} />,
    code: (size: number) => '<Icon name="' + name + '" size={' + size + '} />',
  })),
  ...Object.entries(glyphs)
    .filter(([k]) => /^Icon[A-Z]/.test(k))
    .map(([name, glyph]) => {
      const Glyph = glyph as ComponentType<{ size: number }>
      return {
        name,
        common: false,
        keywords: name
          .split(/(?=[A-Z])/)
          .map((word) => terms[word.toLowerCase()])
          .join(' '),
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
  React.useEffect(() => {
    if (!msg.startsWith('已复制 ')) return
    const timer = window.setTimeout(() => notice(''), 1800)
    return () => window.clearTimeout(timer)
  }, [msg])
  const words = query.trim().toLowerCase().split(/\s+/)
  const found = icons.filter((i) =>
    words.every((word) => (i.name + ' ' + i.keywords).toLowerCase().includes(word)),
  )
  return (
    <div className="tavern-icons">
      <div className="tools">
        <UI.SearchInput
          label="搜索图标"
          placeholder="搜索图标，如 复制、arrow"
          value={query}
          onChange={(e) => {
            set(e.target.value)
            notice('')
          }}
        />
        <UI.Select
          variant="outline"
          aria-label="图标大小"
          value={String(size)}
          onChange={(id) => {
            resize(Number(id))
            notice('')
          }}
          options={[16, 20, 24, 32].map((n) => ({ id: String(n), label: n + ' px' }))}
        />
      </div>
      <small className="notice" role="status">
        {msg || found.length + ' 个图标 · 点击复制 JSX'}
      </small>
      {!found.length && (
        <UI.EmptyState
          status="empty"
          title="没有匹配的图标"
          description="试试更短的关键词，或用英文名称搜索。"
          action={
            <UI.Button variant="outline" onClick={() => set('')}>
              清空搜索
            </UI.Button>
          }
        />
      )}
      {[true, false].map((local) => {
        const list = found.filter((i) => i.common === local)
        return list.length ? (
          <section key={String(local)}>
            <h3>{local ? '常用图标' : '完整图标集'}</h3>
            <div className="icons">
              {list.map((i) => (
                <button
                  key={i.name}
                  title={i.name}
                  data-copied={msg === '已复制 ' + i.name || undefined}
                  onClick={async () => {
                    const code = i.code(size)
                    notice((await UI.writeClipboard(code)) ? '已复制 ' + i.name : code)
                  }}
                >
                  {msg === '已复制 ' + i.name ? <UI.Icon name="check" size={size} /> : i.draw(size)}
                  <span>
                    {i.name
                      .replace(/^Icon/, '')
                      .split(/(?=[A-Z])/)
                      .map((part, index) => (
                        <React.Fragment key={index}>
                          {index > 0 && <wbr />}
                          {part}
                        </React.Fragment>
                      ))}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : null
      })}
    </div>
  )
}
