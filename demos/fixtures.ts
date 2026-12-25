// Shared fixtures for docs & authentic DSH Tavern page demos.
// Keep `people`, `cards`, `entries`, `states`, `keywords` intact for component docs.

export const people = [
  '南枝 · 渡口',
  '林舟 · 夜航来信',
  '沈墨 · 星图',
  '陆川 · 海岛假期',
  '星野 · 列车长',
  '许遥 · 雪山电台',
  '白石 · 旧城档案',
  '简宁 · 雨巷书店',
]

export const cards = people.map((name, i) => ({
  name,
  tags: [i % 2 ? '日常' : '冒险', i < 4 ? '海岸' : '旅行'],
}))

export const states = ['常驻', '非常驻', '禁用'] as const

export type Entry = {
  id: number
  title: string
  state: string
  keys: string
  secondary: string
  content: string
  /** Only applies when state === '常驻' */
  injection?: 'follow' | 'head' | 'tail'
  /** Special DSH Tavern groups */
  group?: 'normal' | 'mvu_update' | 'program'
}

export const entries: Entry[] = [
  {
    id: 0,
    title: '灯塔镇基础设定',
    state: '常驻',
    injection: 'follow',
    keys: '',
    secondary: '',
    content:
      '灯塔镇是一座安静的海边小镇，主街铺着青色石板路，尽头是停业五年的旧花店与防波堤灯塔。潮汐与海雾决定着小镇的作息。',
  },
  {
    id: 1,
    title: '当前状态与值班簿',
    state: '常驻',
    injection: 'tail',
    keys: '',
    secondary: '',
    content:
      '当前时间：{{stat_data.时间与天气}}；位置：{{stat_data.当前位置}}；同行人物：{{stat_data.同行人物}}。正文需自然承接当前状态。',
  },
  {
    id: 2,
    title: '旧花店与蓝色鸢尾',
    state: '非常驻',
    keys: '花店、鸢尾、周姨',
    secondary: '旧地址簿、开放日',
    content:
      '石板路尽头的“鸢尾花房”已关门五年。周姨曾是店主，每年灯塔开放日都会替灯塔门口送花。窗台上的花盆最近仍有人照料。',
  },
  {
    id: 3,
    title: '灯塔镇邮局与未署名信',
    state: '非常驻',
    keys: '邮局、信封、印章',
    secondary: '',
    content:
      '邮局柜台常年放着旧地址簿。未署名的泛黄信封右下角印着一朵蓝色鸢尾花，收件人一栏写着“等灯亮起来的人”。',
  },
  {
    id: 4,
    title: '夜航停航守则（草稿）',
    state: '禁用',
    keys: '客轮、停航、甲板',
    secondary: '',
    content: '起大雾时北岸客轮临时停航，灯塔西窗会挂起提示灯。此设定暂未在当前剧本启用。',
  },
  {
    id: 5,
    title: '[MVU] 灯塔镇值班簿结算规则',
    state: '常驻',
    group: 'mvu_update',
    keys: '',
    secondary: '',
    content:
      '每轮正文结束后，按事件更新 /stat_data/时间与天气、/stat_data/当前位置、/stat_data/随身物品 与 /stat_data/当前线索。',
  },
]

export type TavernCard = {
  id: string
  name: string
  scene: number
  tags: string[]
  starred?: boolean
  lastPlayed: number
  importedAt: number
  description: string
  personality: string
  scenario: string
  postHistory: string
  script: string
  styleRef: string
  worldbooks: { id: string; title: string; primary?: boolean }[]
  assetPacks: number
  greetings: string[]
}

export const tavernCards: TavernCard[] = [
  {
    id: 'lighthouse',
    name: '灯塔小镇 · 雨夜来信',
    scene: 1,
    tags: ['公开样例', '日常', '轻悬疑', 'MVU'],
    starred: true,
    lastPlayed: 8,
    importedAt: 8,
    description:
      '一段温暖、轻悬疑的海边小镇故事。玩家是新来的邮递员，和灯塔管理员林澄一起寻找一封未署名信件的收件人。林澄，28 岁，沉静、细致，熟悉潮汐与镇上的旧事。',
    personality: '温和、细致，有一点幽默感，说话克制，习惯用小动作表达情绪。',
    scenario: '初秋傍晚的小雨刚停，石板路尽头的灯一盏接一盏亮起。',
    postHistory: '',
    script: '雨夜来信 · 三幕剧本大纲',
    styleRef: '沿用全局默认',
    worldbooks: [
      { id: 'wb-lighthouse', title: '灯塔小镇设定集', primary: true },
      { id: 'wb-mvu', title: '灯塔镇值班簿 MVU 规则' },
    ],
    assetPacks: 1,
    greetings: [
      '雨把邮局门前的石板洗得发亮。林澄收起深蓝色的雨伞，把一封泛黄的信放在柜台上。',
      '防波堤的雾刚散，灯塔门口的铜铃响了一声，林澄手里拿着一本旧地址簿。',
    ],
  },
  {
    id: 'ferry',
    name: '南枝 · 渡口纪事',
    scene: 0,
    tags: ['日常', '海岸'],
    starred: false,
    lastPlayed: 6,
    importedAt: 7,
    description: '在南北两岸摆渡的年轻船娘南枝，熟悉每一班涨潮和晚霞。',
    personality: '爽朗直接，爱开玩笑，但对老渡口的规矩格外认真。',
    scenario: '傍晚最后一班渡轮靠岸前十分钟。',
    postHistory: '',
    script: '未绑定',
    styleRef: '无参考',
    worldbooks: [{ id: 'wb-ferry', title: '南北渡口风物志', primary: true }],
    assetPacks: 1,
    greetings: ['汽笛响了两声，南枝把缆绳往桩上一套，冲你招了招手。'],
  },
  {
    id: 'observatory',
    name: '沈墨 · 星图观测站',
    scene: 2,
    tags: ['轻悬疑', 'MVU'],
    starred: true,
    lastPlayed: 7,
    importedAt: 6,
    description: '高海拔旧天文台的驻站记录员，正在核对一份缺失了三十年的星表。',
    personality: '理性冷静，偶尔会因为一颗星的命名陷入长时间沉默。',
    scenario: '冬夜穹顶开启前的观测室。',
    postHistory: '',
    script: '未绑定',
    styleRef: '沿用全局默认',
    worldbooks: [{ id: 'wb-star', title: '观测站档案', primary: true }],
    assetPacks: 0,
    greetings: ['赤道仪发出低沉的嗡鸣，沈墨推了推眼镜，递给你一页手抄坐标。'],
  },
  {
    id: 'island',
    name: '陆川 · 海岛假期',
    scene: 3,
    tags: ['日常', '海岸'],
    lastPlayed: 4,
    importedAt: 5,
    description: '远离城市的海岛民宿主人，擅长冲泡冷萃与修补帆船。',
    personality: '松弛、随和，总能把紧张的气氛聊散。',
    scenario: '午后海风吹动白色遮阳帆的木质露台。',
    postHistory: '',
    script: '未绑定',
    styleRef: '无参考',
    worldbooks: [],
    assetPacks: 1,
    greetings: ['陆川把两杯冰水放在木桌上：“船修好了，下午想绕岛一圈吗？”'],
  },
  {
    id: 'train',
    name: '星野 · 夜行山岭列车',
    scene: 4,
    tags: ['冒险', '轻悬疑'],
    lastPlayed: 5,
    importedAt: 4,
    description: '只在雾夜停靠无名小站的复古列车长，车厢里藏着不同年代的乘客。',
    personality: '礼貌周到，遵守时刻表到近乎苛刻。',
    scenario: '穿过隧道后的三号餐车。',
    postHistory: '',
    script: '未绑定',
    styleRef: '沿用全局默认',
    worldbooks: [{ id: 'wb-train', title: '夜行列车时刻表', primary: true }],
    assetPacks: 2,
    greetings: ['铜怀表咔哒合上，星野微微欠身：“欢迎登车，下一站还有四十分钟。”'],
  },
  {
    id: 'radio',
    name: '许遥 · 雪山电台',
    scene: 5,
    tags: ['冒险', 'MVU'],
    lastPlayed: 3,
    importedAt: 3,
    description: '大雪封山期间坚守短波气象台的电台主播，靠无线电与山脚保持联络。',
    personality: '声音温和而笃定，在风暴夜里格外可靠。',
    scenario: '暴雪前的夜间值班室，短波接收器发出沙沙白噪。',
    postHistory: '',
    script: '未绑定',
    styleRef: '沿用全局默认',
    worldbooks: [{ id: 'wb-radio', title: '雪山短波呼号录', primary: true }],
    assetPacks: 1,
    greetings: ['指示灯跳成暖橙色，许遥按下通话键：“这里是雪山 04 号台，收到请回答。”'],
  },
  {
    id: 'archive',
    name: '白石 · 旧城档案馆',
    scene: 6,
    tags: [],
    lastPlayed: 2,
    importedAt: 2,
    description: '尚未整理标签的本地草稿卡，用于演示「未打标签」筛选与原地编辑。',
    personality: '一丝不苟的旧城档案管理员。',
    scenario: '雨天午后飘着纸墨味的地下阅览室。',
    postHistory: '',
    script: '未绑定',
    styleRef: '无参考',
    worldbooks: [],
    assetPacks: 0,
    greetings: ['白石合上卷宗盒，抬头看了一眼墙上的挂钟。'],
  },
  {
    id: 'bookstore',
    name: '简宁 · 雨巷书店',
    scene: 7,
    tags: ['日常'],
    lastPlayed: 1,
    importedAt: 1,
    description: '藏在旧城雨巷深处的二手书店老板，每本书扉页都留着前主人的便签。',
    personality: '安静耐听，记性极好，能记住每位熟客三年前借过的书。',
    scenario: '梅雨季点着黄铜台灯的书店二楼。',
    postHistory: '',
    script: '未绑定',
    styleRef: '无参考',
    worldbooks: [{ id: 'wb-book', title: '雨巷书单', primary: true }],
    assetPacks: 0,
    greetings: ['门铃轻响，简宁从梯子上探出身：“外头雨大，先喝杯热茶吧。”'],
  },
]

export function keywords(input: string) {
  return [
    ...new Set(
      input
        .split(/[，,、\n]/)
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ]
}
