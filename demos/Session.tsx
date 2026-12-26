import React, { useState } from 'react'
import {
  Badge,
  Dialog,
  Dropdown,
  Inline,
  PanelHeader,
  Section,
  Select,
  SettingRow,
  Stack,
  Switch,
  Text,
} from '@dsh-tavern/ui'
import { Field } from './patterns'

const foregroundTools = [
  { id: 'worldbook_search', label: '世界书检索', desc: '按需检索未常驻的词条原文' },
  { id: 'card_read', label: '人物卡读取', desc: '读取当前角色卡与开场设定' },
  { id: 'memory_search', label: '长期记忆检索', desc: '回查早期楼层的完整原文' },
  { id: 'dice', label: '骰子判定', desc: '执行剧情检定与随机掷骰' },
  { id: 'submit_story', label: '输出走工具调用', desc: '通过 submit_story 提交正文，降低截断风险' },
]

const backgroundTasks = [
  { task: '变量结算', tools: 'mvu_update, read_state' },
  { task: '候选项生成', tools: 'submit_candidates' },
  { task: '舞台导演', tools: 'stage_cue, asset_lookup' },
  { task: '正文精修', tools: 'polish_diff' },
]

const writingSkills = [
  { id: 'pace', label: '慢节奏日常与环境细节', desc: '放慢推进，突出天气、光线与物件触感' },
  { id: 'mystery', label: '轻悬疑线索铺陈', desc: '自然埋设线索，不急于揭晓真相' },
  { id: 'dialogue', label: '克制对白与微动作', desc: '对白简短留白，用动作传达情绪' },
]

export function SessionSettings() {
  const [name, setName] = useState('邮递员')
  const [preset, setPreset] = useState('不使用酒馆预设')
  const [count, setCount] = useState('少量候选')
  const [stageMode, setStageMode] = useState<'stage' | 'bubble' | 'off'>('stage')
  const [stageDialogOpen, setStageDialogOpen] = useState(false)
  const [bgModel, setBgModel] = useState('固定模型')
  const [reasoning, setReasoning] = useState('模型默认')
  const [fgCandidates, setFgCandidates] = useState(false)
  const [bgPreset, setBgPreset] = useState(false)
  const [webSearch, setWebSearch] = useState(false)
  const [enabledTools, setEnabledTools] = useState<string[]>([
    'worldbook_search',
    'card_read',
    'memory_search',
    'dice',
  ])
  const [enabledSkills, setEnabledSkills] = useState<string[]>(['pace', 'dialogue'])
  const [saveStatus, setSaveStatus] = useState('自动保存')

  const settings = {
    name,
    preset,
    count,
    stageMode,
    bgModel,
    reasoning,
    fgCandidates,
    bgPreset,
    webSearch,
    enabledTools,
    enabledSkills,
  }
  const [template, setTemplate] = useState<typeof settings>(() => ({
    ...settings,
    preset: '灯塔慢叙事预设',
    count: '大量候选',
    bgModel: '跟随前台',
  }))

  const unavailable = bgModel === '固定模型'
  const stageStatus =
    stageMode === 'stage' ? '舞台模式已开启' : stageMode === 'bubble' ? '仅对话气泡' : '未开启'

  function markSaved(message?: string) {
    setSaveStatus(message ?? '已保存')
  }

  function toggleTool(id: string, checked: boolean) {
    setEnabledTools((prev) => (checked ? [...new Set([...prev, id])] : prev.filter((x) => x !== id)))
    markSaved()
  }

  function toggleSkill(id: string, checked: boolean) {
    setEnabledSkills((prev) => (checked ? [...new Set([...prev, id])] : prev.filter((x) => x !== id)))
    markSaved()
  }

  return (
    <Stack gap={16} className="ex-session-single">
      <PanelHeader
        title="本局设置"
        description="灯塔小镇 · 雨夜来信 · 仅影响这一局，自动保存"
        badge={
          <Badge tone="neutral">
            <span role="status">{saveStatus}</span>
          </Badge>
        }
      >
        <Dropdown
          label="模板"
          size="sm"
          align="end"
          items={[
            { id: 'save', label: '保存目前设置为默认模板' },
            { id: 'restore', label: '恢复默认模板' },
          ]}
          onSelect={(id) => {
            if (id === 'save') {
              setTemplate(settings)
              markSaved('已保存为默认模板')
            } else {
              setName(template.name)
              setPreset(template.preset)
              setCount(template.count)
              setStageMode(template.stageMode)
              setBgModel(template.bgModel)
              setReasoning(template.reasoning)
              setFgCandidates(template.fgCandidates)
              setBgPreset(template.bgPreset)
              setWebSearch(template.webSearch)
              setEnabledTools(template.enabledTools)
              setEnabledSkills(template.enabledSkills)
              markSaved('已恢复默认模板')
            }
          }}
        />
      </PanelHeader>

      <Section title="玩法" variant="settings">
        <SettingRow title="玩家称呼">
          <div style={{ width: 152 }}>
            <Field
              key={name}
              label="玩家称呼"
              value={name}
              save={(next) => {
                setName(next)
                markSaved()
              }}
            />
          </div>
        </SettingRow>
        <SettingRow title="预设">
          <Select
            aria-label="本局预设"
            value={preset}
            onChange={(v) => {
              setPreset(v)
              markSaved()
            }}
            options={['不使用酒馆预设', '灯塔慢叙事预设', '轻悬疑对白预设']}
          />
        </SettingRow>
        <SettingRow title="候选项数量">
          <Select
            aria-label="候选项数量"
            value={count}
            onChange={(v) => {
              setCount(v)
              markSaved()
            }}
            options={['少量候选', '大量候选']}
          />
        </SettingRow>
      </Section>

      <Section title="舞台" variant="settings">
        <SettingRow title="舞台设置" onClick={() => setStageDialogOpen(true)} chevron>
          <Text variant="secondary" tone="tertiary">
            {stageStatus}
          </Text>
        </SettingRow>
      </Section>

      <Section title="模型" variant="settings">
        <SettingRow
          title="后台模型"
          description={<Inline gap={4}>{unavailable ? '当前不可用，请切换模型' : '已就绪'}</Inline>}
        >
          <Select
            aria-label="本局后台模型"
            value={bgModel}
            onChange={(v) => {
              setBgModel(v)
              markSaved()
            }}
            options={[
              { id: '跟随前台', label: '跟随前台' },
              { id: 'deepseek-chat', label: 'deepseek-chat', group: 'DeepSeek' },
              { id: 'deepseek-reasoner', label: 'deepseek-reasoner', group: 'DeepSeek' },
              { id: '固定模型', label: '固定模型', description: '原配置供应商已停用', group: '已失效' },
            ]}
          />
        </SettingRow>
        <SettingRow title="后台推理强度" disabled={unavailable}>
          <Select
            disabled={unavailable}
            aria-label="后台推理强度"
            value={reasoning}
            onChange={(v) => {
              setReasoning(v)
              markSaved()
            }}
            options={[
              { id: '模型默认', label: '模型默认' },
              { id: '高', label: '高', description: '推荐 · 结算与剧情规划更稳' },
              { id: '中', label: '中' },
              { id: '低', label: '低' },
            ]}
          />
        </SettingRow>
      </Section>

      <Section title="功能" variant="settings">
        <SettingRow title="前台生成候选项">
          <Switch
            label="前台生成候选项"
            checked={fgCandidates}
            onChange={(v) => {
              setFgCandidates(v)
              markSaved()
            }}
          />
        </SettingRow>
        <SettingRow title="后台任务附加预设">
          <Switch
            label="后台任务附加预设"
            checked={bgPreset}
            onChange={(v) => {
              setBgPreset(v)
              markSaved()
            }}
          />
        </SettingRow>
        <SettingRow title="联网搜索">
          <Switch
            label="联网搜索"
            checked={webSearch}
            onChange={(v) => {
              setWebSearch(v)
              markSaved()
            }}
          />
        </SettingRow>
      </Section>

      <Section
        title="前台工具"
        badge={
          <Badge tone="neutral">
            {enabledTools.length} / {foregroundTools.length}
          </Badge>
        }
        action={
          <Dropdown
            label="前台工具操作"
            iconOnly
            variant="ghost"
            size="sm"
            align="end"
            items={[
              { id: 'all', label: '全部开启' },
              { id: 'none', label: '全部关闭' },
            ]}
            onSelect={(id) => {
              setEnabledTools(id === 'all' ? foregroundTools.map((t) => t.id) : [])
              markSaved(id === 'all' ? '已开启全部前台工具' : '已关闭全部前台工具')
            }}
          />
        }
        variant="settings"
        collapsible
        defaultOpen={false}
      >
        {foregroundTools.map((tool) => (
          <SettingRow key={tool.id} title={tool.label} description={tool.desc}>
            <Switch
              label={tool.label}
              checked={enabledTools.includes(tool.id)}
              onChange={(checked) => toggleTool(tool.id, checked)}
            />
          </SettingRow>
        ))}
        <SettingRow
          title="最近请求实际携带的工具"
          description={enabledTools.length ? enabledTools.join(' · ') : '无'}
        />
      </Section>

      <Section title="后台工具" variant="settings" collapsible defaultOpen={false}>
        {backgroundTasks.map((row) => (
          <SettingRow key={row.task} title={row.task} description={row.tools} />
        ))}
      </Section>

      <Section
        title="写作 Skill"
        badge={
          <Badge tone="neutral">
            {enabledSkills.length} / {writingSkills.length}
          </Badge>
        }
        variant="settings"
        collapsible
        defaultOpen={false}
      >
        {writingSkills.map((skill) => (
          <SettingRow key={skill.id} title={skill.label} description={skill.desc}>
            <Switch
              label={skill.label}
              checked={enabledSkills.includes(skill.id)}
              onChange={(checked) => toggleSkill(skill.id, checked)}
            />
          </SettingRow>
        ))}
      </Section>

      <Dialog
        open={stageDialogOpen}
        title="舞台设置"
        closeLabel="关闭"
        onClose={() => setStageDialogOpen(false)}
      >
        <Section title="显示模式" variant="plain">
          <SettingRow title="舞台画面">
            <Select
              aria-label="舞台显示模式"
              value={stageMode}
              onChange={(v) => {
                setStageMode(v as 'stage' | 'bubble' | 'off')
                markSaved('已更新舞台设置')
              }}
              options={[
                { id: 'stage', label: '舞台模式已开启' },
                { id: 'bubble', label: '仅对话气泡' },
                { id: 'off', label: '未开启' },
              ]}
            />
          </SettingRow>
        </Section>
      </Dialog>
    </Stack>
  )
}

export default function Demo() {
  return (
    <div className="tavern-example">
      <div className="sheet">
        <SessionSettings />
      </div>
    </div>
  )
}
