import React, { useEffect, useMemo, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  DSH_FONT_SIZE_SPECS,
  Icon,
  Inline,
  SearchInput,
  SegmentedControl,
  Stack,
  Text,
  spacing,
  writeClipboard,
} from '@dsh-tavern/ui'

type ColorToken = {
  name: string
  cssVar: string
  usage: string
  kind?: 'bg' | 'text' | 'border'
}

const colorGroups: { title: string; subtitle: string; items: ColorToken[] }[] = [
  {
    title: '表面与背景（Surface & Background）',
    subtitle: '用于画布、卡片层级、设置卡片与磨砂浮层（直接共享 DSH ui-theme）',
    items: [
      { name: 'bg-base', cssVar: '--dsw-alias-bg-base', usage: '页面主画布底色' },
      { name: 'bg-layer-1', cssVar: '--dsw-alias-bg-layer-1', usage: '卡片、输入框、面板底面' },
      { name: 'bg-layer-2', cssVar: '--dsw-alias-bg-layer-2', usage: '弹窗 Modal 与高一级卡片底面' },
      { name: 'bg-layer-3', cssVar: '--dsw-alias-bg-layer-3', usage: '高亮分段指示块、更高浮层' },
      { name: 'bg-module-platform', cssVar: '--dsw-alias-bg-module-platform', usage: '中性提示条、只读字段与静音区块' },
      { name: 'settings-card-fill', cssVar: '--dsw-alias-settings-card-fill', usage: 'DSH 设置卡片专用底色（映射到 layer-2）' },
      { name: 'sidebar-fill', cssVar: '--dsw-specific-sidebar-fill', usage: '侧边栏背景底色' },
      { name: 'menu-surface-fill', cssVar: '--dsw-menu-surface-fill', usage: 'MenuSurface 与 Popover 磨砂材质底色' },
    ],
  },
  {
    title: '文字层级（Typography & Labels）',
    subtitle: '建立清晰的信息主次，不在正文中手写灰阶字面量',
    items: [
      { name: 'label-primary', cssVar: '--dsw-alias-label-primary', usage: '主标题、正文、表单值', kind: 'text' },
      { name: 'label-secondary', cssVar: '--dsw-alias-label-secondary', usage: '次级说明、分组标题、默认图标', kind: 'text' },
      { name: 'label-tertiary', cssVar: '--dsw-alias-label-tertiary', usage: '设置行描述、占位符、弱化提示', kind: 'text' },
      { name: 'label-caption', cssVar: '--dsw-alias-label-caption', usage: '快捷键提示、元信息时间戳', kind: 'text' },
      { name: 'label-dimmed', cssVar: '--dsw-alias-label-dimmed', usage: '禁用的日历/表单弱化文字', kind: 'text' },
      { name: 'link', cssVar: '--dsw-alias-link', usage: '正文链接与可点击引用', kind: 'text' },
    ],
  },
  {
    title: '边框与发丝线（Borders & Hairlines）',
    subtitle: 'DSH 中性平面边框一律 0.5px 发丝描边（--dsh-hairline-width）；状态边框保持 1px',
    items: [
      { name: 'border-l1', cssVar: '--dsw-alias-border-l1', usage: '菜单浮层最浅描边、极细分隔', kind: 'border' },
      { name: 'border-l2', cssVar: '--dsw-alias-border-l2', usage: '设置行分割线、Divider、虚线框', kind: 'border' },
      { name: 'border-l3', cssVar: '--dsw-alias-border-l3', usage: 'Outline 按钮、Card 面板描边', kind: 'border' },
      { name: 'border-l4', cssVar: '--dsw-alias-border-l4', usage: 'Input、Textarea、Select 描边', kind: 'border' },
      { name: 'settings-card-stroke', cssVar: '--dsw-alias-settings-card-stroke', usage: 'DSH 设置卡片专用 0.5px 描边', kind: 'border' },
      { name: 'border-selected', cssVar: '--dsw-alias-border-selected', usage: '选中态选项卡片强调描边', kind: 'border' },
    ],
  },
  {
    title: '交互与按钮（Interactive & Controls）',
    subtitle: '黑白高对比主按钮搭配克制的透明悬停洗色，所有 :hover 均收在 @media (hover: hover)',
    items: [
      { name: 'button-primary-fill', cssVar: '--dsw-alias-button-primary-fill', usage: '主按钮实心底色（亮黑/暗白）' },
      { name: 'button-primary-hover', cssVar: '--dsw-alias-button-primary-hover', usage: '主按钮悬停底色' },
      { name: 'interactive-bg-hover', cssVar: '--dsw-alias-interactive-bg-hover', usage: '通用列表、Ghost 按钮与菜单悬停' },
      { name: 'interactive-bg-active', cssVar: '--dsw-alias-interactive-bg-active', usage: '按压态底色' },
      { name: 'interactive-bg-hover-danger', cssVar: '--dsw-alias-interactive-bg-hover-danger', usage: '危险按钮与菜单项悬停底色' },
      { name: 'sidebar-nav-active', cssVar: '--dsw-specific-sidebar-nav-item-active', usage: '列表项与侧边栏选中态底色' },
    ],
  },
  {
    title: '语义状态色（Semantic States）',
    subtitle: '品牌蓝仅用于聚焦环、活动标签与链接；状态色仅表达真实语义',
    items: [
      { name: 'state-business-primary', cssVar: '--dsw-alias-state-business-primary', usage: '聚焦环、输入框激活描边、信息强调' },
      { name: 'state-business-tertiary', cssVar: '--dsw-alias-state-business-tertiary', usage: '品牌强调浅底' },
      { name: 'state-success-primary', cssVar: '--dsw-alias-state-success-primary', usage: '成功状态点、Toast 与完成图标' },
      { name: 'state-success-tertiary', cssVar: '--dsw-alias-state-success-tertiary', usage: '成功提示浅底' },
      { name: 'state-warn-label', cssVar: '--dsw-alias-state-warn-label', usage: '高对比度警告文字与图标' },
      { name: 'state-warn-primary', cssVar: '--dsw-alias-state-warn-primary', usage: '警告状态点与弹窗警告图标' },
      { name: 'state-warn-tertiary', cssVar: '--dsw-alias-state-warn-tertiary', usage: '警告提示浅底' },
      { name: 'state-error-primary', cssVar: '--dsw-alias-state-error-primary', usage: '错误提示、危险按钮与校验失败描边' },
      { name: 'state-done-primary', cssVar: '--dsw-alias-state-done-primary', usage: '已归档/合并完成语义色' },
      { name: 'state-idle-primary', cssVar: '--dsw-alias-state-idle-primary', usage: '未启用、空闲状态点' },
    ],
  },
]

const fontScale = [
  { token: '--dsw-font-xl-24', spec: '24 / 32 · 600', role: '展示级大标题（Hero / 引导页）', sample: 'DSH Tavern 酒馆面板 01' },
  { token: '--dsw-font-l-20', spec: '20 / 28 · 500', role: '一级页面与 PanelHeader 标题', sample: '本局设置 · Session Settings' },
  { token: '--dsw-font-base-strong-16', spec: '16 / 24 · 500', role: 'Modal 弹窗标题与卡片大标题', sample: '确认删除「渡口手记」？' },
  { token: '--dsw-font-s-strong-14', spec: '14 / 22 · 500', role: 'ListItem 标题、卡片标题、强正文', sample: '林舟 · 夜航来信（海岸灯塔线）' },
  { token: '--dsw-font-s-14', spec: '14 / 22 · 400', role: 'SettingRow、Input、Select、Textarea 正文', sample: '防波堤上的灯塔每晚十点熄灭。14px' },
  { token: '--dsw-font-xs-strong-13', spec: '13 / 20 · 500', role: 'Section 分组标题、Alert 标题、分段控件', sample: '前台工具 · 4 / 4 已启用' },
  { token: '--dsw-font-xs-13', spec: '13 / 20 · 400', role: 'Menu 菜单项、Alert 正文、PanelHeader 副标题', sample: '仅在当前对话中生效，刷新预览后重置。' },
  { token: '--dsw-font-xxs-strong-12', spec: '12 / 18 · 500', role: '小号按钮、表格表头、强调角标', sample: '恢复默认 · 12px Medium' },
  { token: '--dsw-font-xxs-12', spec: '12 / 18 · 400', role: 'SettingRow 描述、表单辅助提示', sample: '触发词支持中英文逗号，失焦自动保存。' },
  { token: '--dsw-font-xxxs-11', spec: '11 / 14 · 500', role: 'Badge 徽标、MenuGroup 吸顶标题、元数据', sample: '常驻 · 2 分钟前 · 3.2k tokens' },
]

const radii = [
  { token: '--dsw-radius-xs', px: '4px', usage: '低于 H20：Checkbox、行内代码、键帽' },
  { token: '--dsw-radius-sm', px: '8px', usage: 'H20–28：sm 按钮、Tooltip、紧凑菜单项' },
  { token: '--dsw-radius-md', px: '12px', usage: 'H32–40：md 按钮、Input、Select、ListItem、Alert' },
  { token: '--dsw-radius-lg', px: '16px', usage: '大控件或分组：Card、MenuSurface、Popover、Toast' },
  { token: '--dsw-radius-xl', px: '20px', usage: '独立内容卡片：DSH 设置卡片（Section settings）、引导入口' },
  { token: '--dsw-radius-panel', px: '28px', usage: '主容器：Dialog / Modal 模态面板外壳' },
]

function collectStyleVars(prefix: string): string[] {
  if (typeof document === 'undefined') return []
  const names = new Set<string>()
  const visit = (rules: CSSRuleList | undefined) => {
    if (!rules) return
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule) {
        for (const prop of Array.from(rule.style)) {
          if (prop.startsWith(prefix)) names.add(prop)
        }
      }
      if ('cssRules' in rule) {
        try {
          visit((rule as CSSGroupingRule).cssRules)
        } catch {
          // ignore
        }
      }
    }
  }
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      visit(sheet.cssRules)
    } catch {
      // ignore cross-origin sheets
    }
  }
  return Array.from(names).sort()
}

function useResolvedTokens(vars: readonly string[]) {
  const [values, setValues] = useState<Record<string, string>>({})
  useEffect(() => {
    const read = () => {
      const style = getComputedStyle(document.body)
      const next: Record<string, string> = {}
      for (const v of vars) next[v] = style.getPropertyValue(v).trim()
      setValues(next)
    }
    read()
    const obs = new MutationObserver(read)
    obs.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] })
    return () => obs.disconnect()
  }, [vars])
  return values
}

export default function DesignTokens() {
  const [tab, setTab] = useState<'color' | 'typography' | 'surface' | 'spacing'>('color')
  const [query, setQuery] = useState('')
  const [showAllAlias, setShowAllAlias] = useState(false)
  const [copied, setCopied] = useState('')
  const [contentFontSize, setContentFontSize] = useState<number>(DSH_FONT_SIZE_SPECS.text.default)
  const [codeFontSize, setCodeFontSize] = useState<number>(DSH_FONT_SIZE_SPECS.code.default)

  const liveAliasVars = useMemo(() => collectStyleVars('--dsw-alias-'), [])
  const curatedVars = useMemo(() => colorGroups.flatMap((g) => g.items.map((i) => i.cssVar)), [])
  const watchedVars = useMemo(
    () => Array.from(new Set([...curatedVars, ...(showAllAlias ? liveAliasVars : [])])),
    [curatedVars, liveAliasVars, showAllAlias],
  )
  const resolved = useResolvedTokens(watchedVars)

  async function copy(text: string) {
    const ok = await writeClipboard(text)
    setCopied(ok ? text : '')
    if (ok) window.setTimeout(() => setCopied((cur) => (cur === text ? '' : cur)), 1500)
  }

  const q = query.trim().toLowerCase()
  const filteredLiveAlias = useMemo(
    () => (q ? liveAliasVars.filter((v) => v.toLowerCase().includes(q)) : liveAliasVars),
    [liveAliasVars, q],
  )

  return (
    <div className="dsh-tokens-page">
      <div className="dsh-tokens-bar">
        <div className="dsh-tokens-tabs-scroll">
          <SegmentedControl
            id="dsh-token-tabs"
            label="设计令牌分类"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'color', label: '色彩系统' },
              { value: 'typography', label: '字体与字号' },
              { value: 'surface', label: '圆角与材质' },
              { value: 'spacing', label: '间距与 Text' },
            ]}
          />
        </div>
        {tab === 'color' && (
          <div className="dsh-tokens-controls">
            <div className="dsh-tokens-search">
              <SearchInput
                label="搜索颜色 Token"
                size="sm"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onClear={() => setQuery('')}
              />
            </div>
            <Button
              variant={showAllAlias ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setShowAllAlias((v) => !v)}
            >
              {showAllAlias ? `精简视图` : `全部上游 Token (${liveAliasVars.length})`}
            </Button>
          </div>
        )}
      </div>

      {tab === 'color' && !showAllAlias && (
        <Stack gap={24}>
          {colorGroups.map((group) => {
            const items = q
              ? group.items.filter(
                  (i) =>
                    i.name.toLowerCase().includes(q) ||
                    i.cssVar.toLowerCase().includes(q) ||
                    i.usage.toLowerCase().includes(q),
                )
              : group.items
            if (!items.length) return null
            return (
              <section key={group.title} className="dsh-token-group">
                <div className="dsh-token-group-head">
                  <Text as="h3" variant="bodyStrong">
                    {group.title}
                  </Text>
                  <Text as="p" variant="caption" tone="tertiary">
                    {group.subtitle}
                  </Text>
                </div>
                <div className="dsh-swatch-grid">
                  {items.map((item) => {
                    const expr = `var(${item.cssVar})`
                    const isCopied = copied === expr
                    return (
                      <button
                        type="button"
                        key={item.cssVar}
                        className="dsh-swatch-card"
                        onClick={() => copy(expr)}
                      >
                        <span
                          className="dsh-swatch-preview"
                          data-kind={item.kind ?? 'bg'}
                          style={{ ['--swatch' as string]: expr }}
                        >
                          {item.kind === 'text' && <span className="dsh-swatch-aa">Aa</span>}
                          {item.kind === 'border' && <span className="dsh-swatch-line" />}
                        </span>
                        <span className="dsh-swatch-info">
                          <span className="dsh-swatch-row">
                            <span className="dsh-swatch-name">{item.name}</span>
                            {isCopied && (
                              <span className="dsh-swatch-copied">
                                <Icon name="check" size={12} /> 已复制
                              </span>
                            )}
                          </span>
                          <span className="dsh-swatch-usage">{item.usage}</span>
                          <code className="dsh-swatch-val">{resolved[item.cssVar] || item.cssVar}</code>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </Stack>
      )}

      {tab === 'color' && showAllAlias && (
        <Stack gap={16}>
          <Inline justify="space-between">
            <Text variant="secondary" tone="secondary">
              实时从上游 <code>@dsh-tavern/ui/tokens.css</code>（同步自 DSH <code>ui-theme</code>）枚举的{' '}
              <strong>{filteredLiveAlias.length}</strong> 个 <code>--dsw-alias-*</code> 语义变量：
            </Text>
          </Inline>
          <div className="dsh-swatch-grid">
            {filteredLiveAlias.map((cssVar) => {
              const expr = `var(${cssVar})`
              const short = cssVar.replace('--dsw-alias-', '')
              const kind = short.startsWith('label-') || short === 'link' ? 'text' : short.startsWith('border-') ? 'border' : 'bg'
              return (
                <button type="button" key={cssVar} className="dsh-swatch-card" onClick={() => copy(expr)}>
                  <span className="dsh-swatch-preview" data-kind={kind} style={{ ['--swatch' as string]: expr }}>
                    {kind === 'text' && <span className="dsh-swatch-aa">Aa</span>}
                    {kind === 'border' && <span className="dsh-swatch-line" />}
                  </span>
                  <span className="dsh-swatch-info">
                    <span className="dsh-swatch-row">
                      <span className="dsh-swatch-name">{short}</span>
                      {copied === expr && (
                        <span className="dsh-swatch-copied">
                          <Icon name="check" size={12} /> 已复制
                        </span>
                      )}
                    </span>
                    <code className="dsh-swatch-val">{resolved[cssVar] || cssVar}</code>
                  </span>
                </button>
              )
            })}
          </div>
        </Stack>
      )}

      {tab === 'typography' && (
        <Stack gap={20}>
          <Card padding="md">
            <Stack gap={12}>
              <Inline justify="space-between">
                <Text variant="secondaryStrong">上游 DSH 字体栈与动态字号（ui-theme）</Text>
                <Badge tone="neutral">支持宿主 --dsh-content-font-size</Badge>
              </Inline>
              <div className="dsh-font-families">
                <div className="dsh-font-family-box">
                  <Text variant="caption" tone="tertiary">
                    界面与正文 · --dsw-font-family（优先用户 --dsh-font-family-text）
                  </Text>
                  <div style={{ fontFamily: 'var(--dsw-font-family)', fontSize: 16, marginTop: 4 }}>
                    简体中文与 English 混排 · 0123456789
                  </div>
                </div>
                <div className="dsh-font-family-box">
                  <Text variant="caption" tone="tertiary">
                    等宽代码 · --ds-font-family-code（优先用户 --dsh-font-family-code）
                  </Text>
                  <div style={{ fontFamily: 'var(--ds-font-family-code)', fontSize: 13, marginTop: 4 }}>
                    {'const token = "var(--dsw-font-s-14)" // 14px'}
                  </div>
                </div>
              </div>

              <div className="dsh-font-playground">
                <div className="dsh-font-sliders">
                  <label className="dsh-font-slider">
                    <Inline justify="space-between">
                      <Text variant="captionStrong">正文字号 --dsh-content-font-size</Text>
                      <Text variant="caption" tone="accent" tabular>
                        {contentFontSize}px（默认 {DSH_FONT_SIZE_SPECS.text.default}px）
                      </Text>
                    </Inline>
                    <input
                      type="range"
                      min={DSH_FONT_SIZE_SPECS.text.min}
                      max={DSH_FONT_SIZE_SPECS.text.max}
                      step={1}
                      value={contentFontSize}
                      onChange={(e) => setContentFontSize(Number(e.target.value))}
                    />
                  </label>
                  <label className="dsh-font-slider">
                    <Inline justify="space-between">
                      <Text variant="captionStrong">代码字号 --dsh-code-font-size</Text>
                      <Text variant="caption" tone="accent" tabular>
                        {codeFontSize}px（默认 {DSH_FONT_SIZE_SPECS.code.default}px）
                      </Text>
                    </Inline>
                    <input
                      type="range"
                      min={DSH_FONT_SIZE_SPECS.code.min}
                      max={DSH_FONT_SIZE_SPECS.code.max}
                      step={1}
                      value={codeFontSize}
                      onChange={(e) => setCodeFontSize(Number(e.target.value))}
                    />
                  </label>
                </div>
                <div
                  className="dsh-font-preview-stage"
                  style={
                    {
                      ['--dsh-content-font-size' as string]: `${contentFontSize}px`,
                      ['--dsh-content-font-delta' as string]: `${contentFontSize - 14}px`,
                      ['--dsh-code-font-size' as string]: `${codeFontSize}px`,
                      ['--dsh-code-font-delta' as string]: `${codeFontSize - 11}px`,
                    } as React.CSSProperties
                  }
                >
                  <div style={{ font: 'var(--dsw-font-markdown-h3)' }}>夜航来信 · 对话内容实时缩放预览</div>
                  <div style={{ font: 'var(--dsw-font-markdown-base)', color: 'var(--dsw-alias-label-secondary)' }}>
                    调整上方滑块模拟 DSH 宿主外观设置：正文、标题与{' '}
                    <code
                      style={{
                        font: 'var(--dsw-font-markdown-code)',
                        padding: '1px 5px',
                        borderRadius: 'var(--dsw-radius-xs)',
                        background: 'var(--dsw-alias-markdown-inline-code)',
                        color: 'var(--dsw-alias-label-primary)',
                      }}
                    >
                      inlineCode()
                    </code>{' '}
                    同步按官方 delta 公式联动，界面固定字号（如工具栏按钮与导航）保持稳定。
                  </div>
                </div>
              </div>
            </Stack>
          </Card>

          <Card padding="none">
            <div className="dsh-type-list">
              {fontScale.map((row) => {
                const expr = `font: var(${row.token});`
                const isCopied = copied === expr
                return (
                  <button
                    type="button"
                    key={row.token}
                    className="dsh-type-row"
                    onClick={() => copy(expr)}
                  >
                    <div className="dsh-type-meta">
                      <code>{row.token}</code>
                      <Text variant="caption" tone="tertiary" tabular>
                        {row.spec}
                      </Text>
                      <Text variant="caption" tone="secondary">
                        {isCopied ? '✓ 已复制 CSS' : row.role}
                      </Text>
                    </div>
                    <div className="dsh-type-sample" style={{ font: `var(${row.token})` }}>
                      {row.sample}
                    </div>
                  </button>
                )
              })}
            </div>
          </Card>
        </Stack>
      )}

      {tab === 'surface' && (
        <Stack gap={24}>
          <section className="dsh-token-group">
            <div className="dsh-token-group-head">
              <Text as="h3" variant="bodyStrong">
                圆角阶梯（DSH 统一圆角规范 · Superellipse 1.5）
              </Text>
              <Text as="p" variant="caption" tone="tertiary">
                先确定组件角色再选档位；支持 corner-shape 的浏览器自动启用 superellipse(1.5)，正圆与胶囊（50% / 999px）必须配对 corner-shape: round
              </Text>
            </div>
            <div className="dsh-radius-grid">
              {radii.map((r) => {
                const expr = `var(${r.token})`
                return (
                  <button type="button" key={r.token} className="dsh-radius-card" onClick={() => copy(expr)}>
                    <span className="dsh-radius-box" style={{ borderRadius: expr }} />
                    <span className="dsh-swatch-name">
                      {r.px} · {r.token.replace('--dsw-radius-', '')}
                    </span>
                    <span className="dsh-swatch-usage">
                      {copied === expr ? '✓ 已复制' : r.usage}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="dsh-token-group">
            <div className="dsh-token-group-head">
              <Text as="h3" variant="bodyStrong">
                表面材质、设置卡片与磨砂浮层（Elevation & Vibrancy）
              </Text>
              <Text as="p" variant="caption" tone="tertiary">
                DSH 区分「无阴影设置卡片（R20 + 0.5px 描边）」与「浮起表面（border: 0 + 0.5px 投影描边）」，两者不叠加双层边框
              </Text>
            </div>
            <div className="dsh-elevation-grid">
              <div className="dsh-elev-card dsh-elev-settings-card">
                <Text variant="secondaryStrong">Settings Card（R20 · 无阴影）</Text>
                <Text variant="caption" tone="tertiary">
                  --dsw-alias-settings-card-fill + 0.5px --dsw-alias-settings-card-stroke（Section variant="settings"）
                </Text>
              </div>
              <div className="dsh-elev-card dsh-elev-panel">
                <Text variant="secondaryStrong">Elevation Panel（R16）</Text>
                <Text variant="caption" tone="tertiary">
                  border: 0 + --dsw-elevation-panel（Card 卡片与面板容器）
                </Text>
              </div>
              <div className="dsh-elev-card dsh-elev-prominent">
                <Text variant="secondaryStrong">Elevation Prominent</Text>
                <Text variant="caption" tone="tertiary">
                  border: 0 + --dsw-elevation-prominent（Modal 弹窗与高阶浮层）
                </Text>
              </div>
              <div className="dsh-elev-glass-stage">
                <div className="dsh-elev-glass" data-menu-material="">
                  <Text variant="secondaryStrong">MenuSurface 磨砂玻璃</Text>
                  <Text variant="caption" tone="tertiary">
                    --dsw-menu-surface-fill + blur(40px) saturate(150%)（Menu / Popover 直接复用）
                  </Text>
                </div>
              </div>
            </div>
          </section>
        </Stack>
      )}

      {tab === 'spacing' && (
        <Stack gap={24}>
          <Card padding="md">
            <Stack gap={12}>
              <Text variant="bodyStrong">间距阶梯（4px 基准网格）</Text>
              {spacing
                .filter((n) => n > 0)
                .map((px) => (
                  <div key={px} className="dsh-space-row">
                    <code className="dsh-space-num">{px}px</code>
                    <span className="dsh-space-bar" style={{ width: px * 6 }} />
                    <Text variant="caption" tone="tertiary">
                      {px === 4 && '图标与文字微距、紧凑列表项间隔'}
                      {px === 8 && 'Inline 默认间距、工具栏控件间隔'}
                      {px === 12 && 'Stack / Grid 默认间距、面板内缩'}
                      {px === 16 && 'Card 标准内边距、Section 水平留白'}
                      {px === 20 && '设置页相邻 Section 区块间距'}
                      {px === 24 && 'Modal 弹窗边距与内容留白'}
                      {px === 32 && '页面级大区块视觉呼吸空间'}
                    </Text>
                  </div>
                ))}
            </Stack>
          </Card>

          <Card padding="md">
            <Stack gap={10}>
              <Text variant="bodyStrong">Text 排版原语与 tokens 对象</Text>
              <Text variant="secondary" tone="secondary">
                直接使用导出的 <code>Text</code> 组件或类型安全的 <code>tokens</code> 常量，无需手写 CSS 变量名。
              </Text>
              <Stack gap={6} style={{ paddingTop: 4 }}>
                <Text variant="title">title · 20px 一级标题</Text>
                <Text variant="bodyStrong">bodyStrong · 14px 列表与卡片主标题</Text>
                <Text variant="body" tone="secondary">
                  body · 14px 正文与设置项标签
                </Text>
                <Text variant="caption" tone="tertiary">
                  caption · 12px 辅助说明与状态描述
                </Text>
                <Inline gap={8}>
                  <Text variant="captionStrong" tone="accent">
                    accent
                  </Text>
                  <Text variant="captionStrong" tone="success">
                    success
                  </Text>
                  <Text variant="captionStrong" tone="warning">
                    warning
                  </Text>
                  <Text variant="captionStrong" tone="error">
                    error
                  </Text>
                  <Text variant="code">tokens.color.state.accent</Text>
                </Inline>
              </Stack>
            </Stack>
          </Card>
        </Stack>
      )}
    </div>
  )
}
