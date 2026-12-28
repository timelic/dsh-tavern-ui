import React, { useState } from 'react'
import { Link } from 'dumi'
import { Icon } from '@dsh-tavern/ui'
import './Home.css'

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

const blueScale = ['#0046b8', '#0064dc', '#2d84f8', '#78b4ff', '#d6e8ff']
const neutralScale = ['#162033', '#495770', '#8d9bb3', '#d7e0ee', '#f3f6fb']

function Showcase() {
  const [mode, setMode] = useState<'standalone' | 'host'>('standalone')
  const [enabled, setEnabled] = useState(true)

  return (
    <section className="th-bento-stage" aria-label="组件库风格示意">
      <div className="th-bento-backdrop" aria-hidden="true" />

      <div className="th-bento-badge th-bento-badge-top" aria-hidden="true">
        <i />
        <span>56+ Components</span>
      </div>

      <div className="th-bento">
        {/* Card 1: Typography specimen */}
        <div className="th-card th-card-type" aria-hidden="true">
          <div className="th-card-head">
            <span>TYPOGRAPHY</span>
            <em>16 / 1.5</em>
          </div>
          <div className="th-aa-frame">
            <span>Aa</span>
            <i className="th-h th-h-tl" />
            <i className="th-h th-h-tr" />
            <i className="th-h th-h-bl" />
            <i className="th-h th-h-br" />
          </div>
          <div className="th-type-bars">
            <i style={{ width: '92%' }} />
            <i style={{ width: '68%' }} />
          </div>
        </div>

        {/* Card 2: Interactive Controls & Button Hierarchy */}
        <div className="th-card th-card-controls">
          <div className="th-card-head">
            <span>CONTROLS</span>
            <div className="th-seg" role="tablist" aria-label="切换运行模式示意">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'standalone'}
                onClick={() => setMode('standalone')}
              >
                独立应用
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'host'}
                onClick={() => setMode('host')}
              >
                酒馆插件
              </button>
            </div>
          </div>

          <div className="th-btn-row" aria-hidden="true">
            <span className="th-btn th-btn-primary">Primary</span>
            <span className="th-btn th-btn-soft">Secondary</span>
            <span className="th-btn th-btn-outline">Outline</span>
          </div>

          <div className="th-ctrl-row">
            <div className="th-slider-track" aria-hidden="true">
              <i className="th-slider-fill" style={{ width: mode === 'standalone' ? '64%' : '38%' }} />
              <i className="th-slider-knob" style={{ left: mode === 'standalone' ? '64%' : '38%' }} />
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              aria-label="切换示意开关"
              className="th-switch-mock"
              onClick={() => setEnabled((v) => !v)}
            >
              <i />
            </button>
          </div>
        </div>

        {/* Card 3: Bold DSH Blue Blueprint Anchor (Avatars + Icons) */}
        <div className="th-card th-card-blue" aria-hidden="true">
          <div className="th-card-head th-card-head-blue">
            <span>IDENTITY</span>
            <em>44+ Icons</em>
          </div>

          <div className="th-av-stack">
            <div className="th-av th-av-solid">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="8.5" r="3.5" />
                <path d="M5.5 19.5a6.5 6.5 0 0113 0" />
              </svg>
            </div>
            <div className="th-av th-av-tint">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                <circle cx="12" cy="8.5" r="3.5" />
                <path d="M5.5 19.5a6.5 6.5 0 0113 0" />
              </svg>
            </div>
            <div className="th-av th-av-glass">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                <circle cx="12" cy="8.5" r="3.5" />
                <path d="M5.5 19.5a6.5 6.5 0 0113 0" />
              </svg>
            </div>
            <div className="th-av th-av-count">+9</div>
          </div>

          <div className="th-icon-tiles">
            <span>
              <Icon name="book" size={16} />
            </span>
            <span>
              <Icon name="chat" size={16} />
            </span>
            <span>
              <Icon name="users" size={16} />
            </span>
            <span>
              <Icon name="layers" size={16} />
            </span>
          </div>
        </div>

        {/* Card 4: DSH Blue & White Color Tokens */}
        <div className="th-card th-card-tokens" aria-hidden="true">
          <div className="th-card-head">
            <span>COLOR TOKENS</span>
            <em>#0064DC</em>
          </div>
          <div className="th-swatches">
            <div className="th-swatch-row">
              {blueScale.map((hex) => (
                <i key={hex} style={{ background: hex }} />
              ))}
            </div>
            <div className="th-swatch-row">
              {neutralScale.map((hex) => (
                <i key={hex} style={{ background: hex }} />
              ))}
            </div>
          </div>
          <div className="th-token-meta">
            <span>radius: 8px</span>
            <span>light / dark</span>
          </div>
        </div>

        {/* Card 5: Bottom Full-Width Code Sync Strip */}
        <div className="th-card th-card-code" aria-hidden="true">
          <div className="th-code-line">
            <span className="kw">import</span>
            <span className="br">{' { '}</span>
            <span className="id">Button, Dialog, Tabs</span>
            <span className="br">{' } '}</span>
            <span className="kw">from</span>
            <span className="str">{` '@dsh-tavern/ui'`}</span>
          </div>
          <div className="th-code-tag">
            <i />
            <span>Tokens Synced</span>
          </div>
        </div>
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
        <Showcase />
      </div>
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
      <QuickStart />
    </div>
  )
}
