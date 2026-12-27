import React, { useState } from 'react'
import { Link } from 'dumi'
import { Button, Icon, Switch, Select, Slider } from '@dsh-tavern/ui'
import Scene from './Scene'
import { cards, entries } from './fixtures'
import './Home.css'

const examples = [
  ['cards', '人物卡库', 'users'],
  ['book', '世界书', 'book'],
  ['assets', '舞台素材', 'image'],
  ['dialogue', '游玩对话', 'chat'],
  ['session', '本局设置', 'sliders'],
]
const categories = [
  [
    '按钮与图标',
    '用图标和文字标明操作，让常用命令在紧凑的工具栏里也容易找到。',
    'Button',
    'IconButton',
    'Icon',
  ],
  ['表单输入', '从角色命名到模型选择，为不同类型的设置提供合适的输入控件。', 'Input', 'Select', 'Switch'],
  ['菜单与浮层', '就地展开更多操作，或用对话框让玩家确认重要的选择。', 'Menu', 'Popover', 'Dialog'],
  ['布局与分组', '用堆叠、网格和标签页组织内容，让人物卡库适应不同屏幕。', 'Stack', 'Grid', 'Tabs'],
  ['信息展示', '把头像、状态和简介组合成人物卡，让玩家快速了解角色。', 'Card', 'Avatar', 'Badge'],
  ['状态反馈', '从加载占位到保存提示，让玩家知道当前进度和下一步操作。', 'Alert', 'Toast', 'Skeleton'],
]

// Small illustrations of the controls in each family.
function Illustration({ name }: { name: string }) {
  return (
    <svg className="th-art" viewBox="0 0 108 84" aria-hidden="true" fill="currentColor">
      {name === 'Button' && (
        <>
          <rect x="5" y="19" width="86" height="42" rx="10" opacity=".16" />
          <rect x="0" y="12" width="86" height="42" rx="10" />
          <path d="M16 33h12m-6-6v12m16-6h28" stroke="white" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M64 38l7 37 8-12 11 13 7-6-11-13 15-4z"
            stroke="white"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </>
      )}
      {name === 'Input' && (
        <>
          <rect
            x="3"
            y="8"
            width="94"
            height="34"
            rx="7"
            fillOpacity=".1"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path d="M18 24h35m8-9v19" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <rect x="3" y="51" width="48" height="24" rx="12" />
          <circle cx="39" cy="63" r="8" fill="white" />
          <path d="M64 64h29" stroke="currentColor" opacity=".35" strokeWidth="6" strokeLinecap="round" />
        </>
      )}
      {name === 'Menu' && (
        <>
          <rect x="0" y="10" width="70" height="46" rx="8" opacity=".22" />
          <rect x="25" y="22" width="72" height="55" rx="8" />
          <path d="M40 38h41m-41 12h31m-31 12h20" stroke="white" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {name === 'Stack' &&
        [0, 1, 2].map((i) => (
          <path
            key={i}
            transform={`translate(0 ${i * 16})`}
            d="M2 25 50 2l48 23-48 23z"
            opacity={1 - i * 0.32}
          />
        ))}
      {name === 'Card' && (
        <>
          <rect x="1" y="10" width="96" height="65" rx="10" opacity=".15" />
          <circle cx="26" cy="37" r="12" />
          <path d="M8 62a19 19 0 0136 0Z" />
          <path d="M54 35h28m-28 14h18" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          <circle cx="89" cy="14" r="10" stroke="white" strokeWidth="3" />
        </>
      )}
      {name === 'Alert' && (
        <>
          <rect x="0" y="17" width="100" height="49" rx="10" opacity=".16" />
          <circle cx="26" cy="41" r="16" />
          <path
            d="M19 41l5 5 10-11"
            fill="none"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M53 35h31m-31 12h20" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

const themes = [
  ['夜航', '#3965dd', 1, '林舟', '灯塔亮起来了。你看，那艘船正沿着光，慢慢驶进港口。'],
  ['暮色', '#bc506c', 0, '南枝', '渡船还没到。我们在岸边坐一会儿，看最后一抹晚霞吧。'],
  ['海岛', '#008277', 3, '陆川', '等风再大一点，我们就扬帆出发。听说岛的另一边有片白沙滩。'],
] as const

function ThemeDemo() {
  const [theme, setTheme] = useState(0)
  const [size, setSize] = useState(17)
  const [radius, setRadius] = useState(10)
  const [, accent, scene, name, line] = themes[theme]
  return (
    <section className="th-theme">
      <h2>为故事换个主题</h2>
      <p>切换场景，调整字号和圆角，看看同一组组件如何适应不同的故事。</p>
      <div
        className="th-studio"
        style={
          {
            '--dsh-ui-accent': accent,
            '--dsh-ui-radius-md': radius + 'px',
            '--dsh-ui-btn-primary-bg': accent,
            '--dsh-ui-btn-primary-fg': 'white',
            '--dsh-ui-btn-primary-hover': 'color-mix(in srgb, var(--dsh-ui-accent), black 12%)',
          } as React.CSSProperties
        }
      >
        <div className="th-stage">
          <Scene index={scene} />
          <div aria-live="polite">
            <strong>{name}</strong>
            <span style={{ fontSize: size }}>{line}</span>
          </div>
        </div>
        <div className="th-settings">
          <strong>场景主题</strong>
          <div>
            {themes.map(([title, color], i) => (
              <button key={title} type="button" aria-pressed={theme === i} onClick={() => setTheme(i)}>
                <i style={{ background: color }} />
                {title}
              </button>
            ))}
          </div>
          <strong>对话字号</strong>
          <Slider
            label="对话字号"
            min={14}
            max={22}
            value={size}
            onValueChange={setSize}
            showValue
            formatValue={(v) => v + ' px'}
          />
          <strong>圆角大小</strong>
          <Slider
            label="圆角大小"
            min={0}
            max={22}
            value={radius}
            onValueChange={setRadius}
            showValue
            formatValue={(v) => v + ' px'}
          />
          <footer>
            <Button
              variant="primary"
              onClick={() => {
                setTheme(0)
                setSize(17)
                setRadius(10)
              }}
            >
              恢复默认
            </Button>
            <Link to="/components/tokens">
              设计令牌 <Icon name="arrowRight" />
            </Link>
          </footer>
        </div>
      </div>
    </section>
  )
}

const options = cards.map(({ name }, i) => ({ id: String(i), label: name }))

function Workspace() {
  const [index, choose] = useState(1)
  const [showTags, setTags] = useState(true)
  const [visible, setVisible] = useState([1, 0, 3])
  function selectCard(id: string) {
    const next = Number(id)
    if (!visible.includes(next)) setVisible([next, 0, 3])
    choose(next)
  }
  return (
    <section className="th-window" aria-label="酒馆交互预览">
      <nav aria-label="预览导航">
        <strong>
          <img src="/favicon.svg" width="23" alt="" />
          DSH Tavern
        </strong>
        <b>
          <Icon name="sidebar" />
          工作台
        </b>
        <small>我的酒馆</small>
        {examples.map(([slug, title, icon]) => (
          <Link key={slug} to={'/examples/' + slug}>
            <Icon name={icon} />
            {title}
          </Link>
        ))}
      </nav>
      <div className="th-work">
        <strong className="th-greeting">
          <Icon name="sun" size={25} />
          你好，旅行者
        </strong>
        <div className="th-stats">
          {[
            ['人物卡', cards.length],
            ['世界书条目', entries.length],
            ['常驻条目', entries.filter((e) => e.state === '常驻').length],
          ].map(([name, value]) => (
            <div key={name}>
              {name}
              <strong>{value}</strong>
            </div>
          ))}
        </div>
        <div className="th-row">
          <strong>人物卡</strong>
          <span>
            显示标签 <Switch size="sm" label="显示标签" checked={showTags} onChange={setTags} />
          </span>
        </div>
        <div className="th-scenes">
          {visible.map((i) => (
            <button type="button" key={i} aria-pressed={index === i} onClick={() => choose(i)}>
              <div>
                <Scene index={i} />
                {showTags && (
                  <span className="tags">
                    {cards[i].tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </span>
                )}
              </div>
              {cards[i].name}
            </button>
          ))}
        </div>
        <div className="th-row th-picker">
          <Select aria-label="人物卡" value={String(index)} onChange={selectCard} options={options} />
          <Link to="/examples/dialogue">
            <Icon name="play" size={14} />
            进入对话
          </Link>
        </div>
        <div className="th-row">
          <strong>世界书</strong>
          <Link to="/examples/book">
            查看全部 <Icon name="right" size={12} />
          </Link>
        </div>
        {entries.slice(0, 3).map((entry, i) => (
          <Link className="th-entry" key={entry.id} to="/examples/book">
            <Icon name={['book', 'file', 'folder'][i]} />
            {entry.title}
            <small>{entry.state}</small>
          </Link>
        ))}
      </div>
    </section>
  )
}

function QuickStart() {
  const [host, setHost] = useState(false)
  const [status, setStatus] = useState('')
  const code = `import '@dsh-tavern/ui/tokens/${host ? 'dsh-host' : 'standalone'}.css'
import '@dsh-tavern/ui/style.css'
import { Button } from '@dsh-tavern/ui'

export default function Start() {
  return <Button variant="primary">开始游戏</Button>
}`
  return (
    <section id="start" className="th-start">
      <div>
        <h2>开始使用</h2>
        <p>
          {host
            ? '在酒馆插件中加载宿主令牌，跟随酒馆当前主题。'
            : '在独立应用中加载主题和组件样式，渲染第一个按钮。'}
        </p>
        <Link to="/components/tokens">
          查看设计令牌 <Icon name="arrowRight" />
        </Link>
      </div>
      <div className="th-code">
        <div>
          {['独立应用', '酒馆插件'].map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={host === Boolean(i)}
              onClick={() => {
                setHost(Boolean(i))
                setStatus('')
              }}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            aria-live="polite"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(code)
                setStatus('已复制')
              } catch {
                setStatus('请手动复制')
              }
            }}
          >
            <Icon name="copy" size={15} />
            {status || '复制'}
          </button>
        </div>
        <pre>{code}</pre>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <div className="tavern-home">
      <div className="th-hero">
        <div className="th-intro">
          <h1>为酒馆而生的组件库</h1>
          <p>DSH Tavern UI 为酒馆和插件开发者提供 React 组件，帮你在桌面和手机上构建一致的游玩体验。</p>
          <div className="th-actions">
            <a href="#start">开始使用</a>
            <Link to="/components/button">
              <Icon name="layers" size={20} />
              浏览组件
            </Link>
          </div>
          <div className="th-tech">
            <span>
              <svg viewBox="-12 -11 24 22" width="34" fill="none" stroke="currentColor" aria-hidden="true">
                {[0, 60, 120].map((angle) => (
                  <ellipse key={angle} rx="11" ry="4.2" transform={`rotate(${angle})`} />
                ))}
                <circle r="1.6" fill="currentColor" />
              </svg>
              React
            </span>
            <span>
              <b>TS</b>TypeScript
            </span>
          </div>
        </div>
        <Workspace />
      </div>
      <section className="th-examples">
        <h2>探索酒馆页面示例</h2>
        <div>
          {examples.map(([slug, title, icon]) => (
            <Link to={'/examples/' + slug} key={slug}>
              <Icon name={icon} size={28} />
              {title}
            </Link>
          ))}
        </div>
      </section>
      <section className="th-library">
        <h2>搭建酒馆界面的常用组件</h2>
        <p>选择组件，查看用法、API 和可交互的手机示例。</p>
        <div>
          {categories.map(([title, description, ...items]) => (
            <article key={title}>
              <Illustration name={items[0]} />
              <h3>{title}</h3>
              <p>{description}</p>
              <div>
                {items.map((item) => (
                  <Link key={item} to={'/components/' + item.toLowerCase()}>
                    {item}
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
      <ThemeDemo />
      <QuickStart />
    </div>
  )
}
