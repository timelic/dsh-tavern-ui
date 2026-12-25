// Synthetic P0 resources only. Keep these portable across documentation tools.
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
export const states = ['常驻', '非常驻', '禁用']
export type Entry = {
  id: number
  title: string
  state: string
  keys: string
  secondary: string
  content: string
}
export const entries: Entry[] = [
  {
    id: 0,
    title: '灯塔',
    state: '非常驻',
    keys: '灯塔、雾夜',
    secondary: '',
    content: '防波堤上的灯塔每晚十点熄灭。港口停航时，守塔人会在西窗挂起一盏蓝灯。',
  },
  {
    id: 1,
    title: '夜航班次',
    state: '常驻',
    keys: '夜航、周五',
    secondary: '',
    content: '夜航客轮只在周五开往北岸，末班船于十点十五分解缆。',
  },
  {
    id: 2,
    title: '海边书店',
    state: '非常驻',
    keys: '书店、旧信',
    secondary: '',
    content: '海边书店周一休馆，靠窗的木桌上常年留着一盏黄铜台灯。',
  },
  {
    id: 3,
    title: '北岸邮局',
    state: '非常驻',
    keys: '邮局、明信片',
    secondary: '',
    content: '北岸邮局替过路船员寄存未领取的信件，保管期限为三个月。',
  },
  {
    id: 4,
    title: '客轮守则',
    state: '禁用',
    keys: '船票、甲板',
    secondary: '',
    content: '登船须出示当日船票，起雾时甲板仅对船员开放。',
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
