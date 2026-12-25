import React, { useState } from 'react'
import { Link } from 'dumi'
import { Icon, SettingRow, Switch, Select } from '@dsh-tavern/ui'
import Scene from './Scene'
import { cards } from './fixtures'

const examples = [
  ['cards', '人物卡库', '三态筛选、每行步进与卡片详情', 'M8 4h12v15H8zM4 8v14h12M12 9h4m-4 5h3'],
  ['session', '本局设置', '玩法、舞台入口、模型与折叠工具', 'M3 7h5m4 0h9M3 17h9m4 0h5M8 4h4v6H8zM12 14h4v6h-4z'],
  ['book', '世界书详情', '注入头部/尾部、常驻排布与触发词', 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
  ['assets', '舞台素材与 CG', 'CG 安全区、差分变体与获取素材包', 'M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm4 8l2.5-3 3.5 4.5 2-2.5 3 4H6l2-3z'],
  ['dialogue', '游玩对话与精修', '变量回执、候选项、精修与上下文', 'M5 6h14a2 2 0 012 2v7a2 2 0 01-2 2H9l-4 3v-3H5a2 2 0 01-2-2V8a2 2 0 012-2z'],
]

const groups = [
  ['tokens', '设计规范', 'Design Tokens · 使用与迁移约束'],
  ['button', '按钮与图标', 'Button · IconButton · Icon'],
  ['input', '表单输入', 'Input · SearchInput · Textarea · InlineEditor · Upload · DatePicker'],
  ['menu', '菜单与浮层', 'Menu · Popover · HoverCard · Dialog · RiskConfirmation · ImageLightbox · DropZone'],
  ['stack', '布局与分组', 'Section · Tabs · SegmentedTabs · Pagination · AnimatedRows · Stack · Grid'],
  ['card', '信息展示', 'Card · Pill · StatusBadge · DiffBlock · JsonTree · CodeBlock · MarkdownText · QrCode'],
  ['alert', '状态反馈', 'Alert · FailureNotice · Toast · Message · TextShimmer · ConnectionIndicator · EmptyState'],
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
            忠实于 DeepSeek Harness 设计语言的 React 组件库与交互手册。
            <br />
            复用 DSH 原生控件与语义 Token，桌面与手机端实时对照。
          </p>
          <div className="actions">
            <Link to="/components/button">
              浏览组件 <span aria-hidden>→</span>
            </Link>
            <Link to="/components/tokens">
              设计令牌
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
      <h2 className="catalog-heading">组件分类</h2>
      <div className="catalog-grid">
        {groups.map(([slug, title, items]) => (
          <Link key={slug} to={'/components/' + slug} className="catalog-card">
            <span className="catalog-title">
              {title}
              <span aria-hidden>→</span>
            </span>
            <small>{items}</small>
          </Link>
        ))}
      </div>
    </div>
  )
}
