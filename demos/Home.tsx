import React, { useState } from 'react'
import { Link } from 'dumi'
import { Icon, SettingRow, Switch, Select } from '@dsh-tavern/ui'
import Scene from './Scene'
import { cards } from './fixtures'

const examples = [
  ['cards', '选择人物卡', '搜索、筛选与批量收藏', 'M8 4h12v15H8zM4 8v14h12M12 9h4m-4 5h3'],
  ['session', '本局设置', '切换预设与模型参数', 'M3 7h5m4 0h9M3 17h9m4 0h5M8 4h4v6H8zM12 14h4v6h-4z'],
  ['book', '世界书详情', '编辑条目与触发关键词', 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
]
export default function Home() {
  const [index, choose] = useState(1)
  const [showTags, setTags] = useState(true)
  return (
    <div className="tavern-home">
      <div className="intro">
        <div>
          <div className="package">@dsh-tavern/ui</div>
          <h1>
            DSH Tavern <em>UI</em>
          </h1>
          <p>
            为酒馆与插件作者打造的 React 组件库。
            <br />
            试用原生控件，复制示例代码，搭建你的酒馆界面。
          </p>
          <div className="actions">
            <Link to="/components/button">
              浏览组件 <span aria-hidden>→</span>
            </Link>
            <Link to="/components/icon">
              <Icon name="search" />
              查找图标
            </Link>
          </div>
        </div>
        <div className="sample">
          <div className="landscape">
            <Scene index={index} />
            {showTags && (
              <div className="tags">
                {cards[index].tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            )}
          </div>
          <div className="controls">
            <SettingRow title="人物卡">
              <Select
                aria-label="人物卡"
                value={String(index)}
                onChange={(id) => choose(Number(id))}
                options={cards.map(({ name }, i) => ({ id: String(i), label: name }))}
              />
            </SettingRow>
            <SettingRow title="显示标签">
              <Switch label="显示标签" checked={showTags} onChange={setTags} />
            </SettingRow>
          </div>
        </div>
      </div>
      <h2>页面示例</h2>
      <div className="examples">
        {examples.map(([slug, title, detail, path]) => (
          <Link key={slug} to={'/examples/' + slug}>
            <svg
              aria-hidden
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <path d={path} />
            </svg>
            <span>
              {title}
              <small>{detail}</small>
            </span>
            <span aria-hidden>↗</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
