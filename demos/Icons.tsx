import React, { useState } from 'react'
import { Icon, iconNames, SearchInput, tavernIconNames, type TavernIconName } from '@dsh-tavern/ui'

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

export default function Icons() {
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('点击图标复制 JSX')
  const keyword = query.toLowerCase().replace(/\s/g, '')
  const groups = [
    { title: '酒馆彩色图标', items: tavernIconNames.map((name) => ({ name, label: labels[name] })) },
    { title: '线性图标', items: iconNames.map((name) => ({ name, label: name })) },
  ].map(({ title, items }) => ({
    title,
    items: items.filter(({ name, label }) =>
      [name, label, title].some((value) => value.toLowerCase().replace(/\s/g, '').includes(keyword)),
    ),
  }))

  async function copy(name: string) {
    const jsx = `<Icon name="${name}" size={24} />`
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
        ({ title, items }) =>
          items.length > 0 && (
            <section key={title}>
              <h3>{title}</h3>
              <div className="icons">
                {items.map(({ name, label }) => (
                  <button key={name} type="button" title={name} onClick={() => copy(name)}>
                    <Icon name={name} size={24} />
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
