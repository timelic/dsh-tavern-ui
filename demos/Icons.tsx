import React, { useState } from 'react'
import {
  Icon,
  iconNames,
  SearchInput,
  Segmented,
  tavernIconNames,
  type BuiltinIconName,
  type TavernIconName,
} from '@dsh-tavern/ui'

const labels: Record<TavernIconName, string> = {
  tavernStatus: '酒馆状态',
  sessionSettings: '本局设置',
  characterCards: '人物卡库',
  worldBooks: '世界书库',
  presets: '预设',
  personas: '人设管理',
  guideLibrary: 'Guide 库',
  cardMemory: '改卡记忆',
  regexLibrary: '正则库',
  scriptLibrary: '剧本库',
  skillLibrary: 'Skill 库',
  stageSettings: '舞台设置',
  stageAssets: '舞台素材',
  stageEngine: '舞台引擎',
  fateDice: '命运之骰',
  narrativeDamper: '叙事阻尼器',
  plotCompass: '剧情罗盘',
  storyDirector: '侧边导演',
  whiteGlove: '白手套',
  importExport: '导出与导入',
  files: '文件',
  cardScripts: '卡片脚本',
  attachmentPreview: '附件预览',
  sideChat: '侧边对话',
  clueCollection: '线索收集(beta)',
  appearance: '外观与主题',
}

const keywords: Record<BuiltinIconName, string> = {
  search: '搜索',
  plus: '添加',
  minus: '减少',
  check: '确认',
  close: '关闭',
  closeCircle: '圆形关闭',
  settings: '设置',
  down: '向下',
  up: '向上',
  left: '向左',
  right: '向右',
  arrowLeft: '左箭头',
  arrowRight: '右箭头',
  arrowUp: '上箭头',
  arrowDown: '下箭头',
  edit: '编辑',
  copy: '复制',
  refresh: '刷新',
  reset: '重置',
  trash: '删除',
  warning: '警告',
  error: '错误',
  success: '成功',
  info: '信息',
  help: '帮助',
  sparkle: '星芒',
  book: '书籍',
  upload: '上传',
  download: '下载',
  more: '更多',
  moreVertical: '竖向更多',
  play: '播放',
  pause: '暂停',
  stop: '停止',
  sliders: '调节',
  checklist: '清单',
  drag: '拖拽',
  eye: '显示',
  eyeOff: '隐藏',
  folderOpen: '打开文件夹',
  newChat: '新建对话',
  folder: '文件夹',
  file: '文件',
  link: '链接',
  externalLink: '外部链接',
  lock: '锁定',
  unlock: '解锁',
  user: '用户',
  users: '用户组',
  image: '图片',
  volume: '音量',
  volumeMute: '静音',
  music: '音乐',
  mic: '麦克风',
  globe: '地球',
  code: '代码',
  terminal: '终端',
  filter: '筛选',
  sort: '排序',
  tag: '标签',
  star: '收藏',
  pin: '固定',
  layers: '图层',
  inbox: '收件箱',
  hash: '井号',
  puzzle: '插件',
  branch: '分支',
  history: '历史',
  phone: '手机',
  monitor: '显示器',
  sidebar: '侧栏',
  expand: '展开',
  collapse: '收起',
  eyedropper: '取色',
  chat: '对话',
  send: '发送',
  sun: '日间',
  moon: '夜间',
  archive: '归档',
  package: '素材包',
  zoomIn: '放大',
  auto: '自动播放',
  skip: '跳过',
  list: '列表',
  menu: '菜单',
  face: '表情',
  userOff: '隐藏人物',
  stage: '舞台',
  previousTrack: '上一首',
  nextTrack: '下一首',
  wave: '波形',
  card: '卡片',
  headphones: '耳机',
  die: '骰子',
  clip: '导出片段',
  clock: '时钟',
  calendar: '日历',
  turn: '回合',
  recent: '最近',
  skipToEnd: '跳到底部',
  film: '电影模式',
  widget: '组件',
  dieHidden: '暗骰',
  sortAscending: '升序',
  sortDescending: '降序',
  script: '脚本',
  language: '语言',
  outfit: '服装',
  share: '分享',
  crop: '裁剪',
  ruler: '标尺',
  swap: '交换',
  avatarUpload: '上传头像',
  palette: '调色板',
  circle: '圆形',
  stateCard: '卡片状态',
  undo: '撤销',
  judge: '判定',
  shoppingBag: '物品',
  textCard: '文字卡',
  redact: '遮挡',
  timer: '计时器',
  ambience: '环境音',
  layout: '布局',
  clapperboard: '场记板',
  megaphone: '扩音器',
  entrance: '入场',
  catalogue: '目录',
  sources: '来源',
  ban: '禁用',
  paperclip: '附件',
  gauge: '仪表盘',
  bookOpen: '打开的书',
  nodes: '节点',
  fileSparkle: '技能文档',
  regex: '正则',
  fileText: '文档',
  compass: '罗盘',
  damper: '阻尼器',
  diceD20: '二十面骰',
  audiobook: '有声书',
  trophy: '奖杯',
  feather: '羽毛',
  imageSparkle: '配图',
  journal: '记忆簿',
  portraitStack: '人物历史',
  power: '电源',
  chip: '芯片',
  mug: '酒杯',
  rollbackTo: '回退到',
  alignLeft: '左对齐',
  starFilled: '已收藏',
}

export default function Icons() {
  const [size, setSize] = useState('native')
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('点击图标复制 JSX')
  const keyword = query.toLowerCase().replace(/\s/g, '')
  const groups = [
    { title: '酒馆图标', grid: 24, items: tavernIconNames.map((name) => ({ name, label: labels[name] })) },
    { title: '通用图标', grid: 16, items: iconNames.map((name) => ({ name, label: name })) },
  ].map(({ title, grid, items }) => ({
    title,
    grid,
    displaySize: size === 'native' ? grid : Number(size),
    items: items.filter(({ name, label }) =>
      [name, label, title, Object.hasOwn(keywords, name) ? keywords[name as BuiltinIconName] : ''].some(
        (value) => value.toLowerCase().replace(/\s/g, '').includes(keyword),
      ),
    ),
  }))

  async function copy(name: string, displaySize: number) {
    const jsx = `<Icon name="${name}" size={${displaySize}} />`
    try {
      await navigator.clipboard.writeText(jsx)
      setNotice(`已复制 ${jsx}`)
    } catch {
      setNotice(`请手动复制 ${jsx}`)
    }
  }
  return (
    <div className="tavern-icons">
      <div className="tools">
        <div className="icon-size">
          <span>尺寸 (px)</span>
          <Segmented
            aria-label="图标尺寸（像素）"
            size="sm"
            options={[
              { label: '原始', value: 'native' },
              ...[14, 16, 18, 20, 22, 24, 32].map((n) => ({ label: String(n), value: String(n) })),
            ]}
            value={size}
            onValueChange={setSize}
          />
        </div>
        <SearchInput
          label="搜索图标"
          placeholder="按入口或图标名称搜索"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <p className="notice" role="status">
        {notice}
      </p>
      {groups.every((group) => !group.items.length) && <p>没有匹配的图标</p>}
      {groups.map(
        ({ title, grid, displaySize, items }) =>
          items.length > 0 && (
            <section key={title}>
              <h3>{title} <small>{grid} × {grid} 网格</small></h3>
              <div className="icons">
                {items.map(({ name, label }) => (
                  <button key={name} type="button" title={name} onClick={() => copy(name, displaySize)}>
                    <Icon name={name} size={displaySize} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </section>
          ),
      )}
    </div>
  )
}
