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
export const entries: Entry[] = ['灯塔', '夜航班次', '海边书店', '北岸邮局', '客轮守则'].map((title, id) => ({
  id,
  title,
  state: id === 1 ? '常驻' : id === 4 ? '禁用' : '非常驻',
  keys: title + '、码头',
  secondary: '',
  content: [
    '防波堤上的灯塔每晚十点熄灭。港口停航时，守塔人会在西窗挂起一盏蓝灯。',
    '夜航客轮只在周五开往北岸。',
    '书店周一休息。',
    '邮局寄存未领取的信件。',
    '登船须出示船票。',
  ][id],
}))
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
