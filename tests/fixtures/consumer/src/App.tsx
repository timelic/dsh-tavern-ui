import * as React from 'react'
import {
  Button,
  Icon,
  Section,
  Select,
  SettingRow,
  Slider,
  Switch,
} from '@dsh-tavern/ui'

const EFFORT_OPTIONS = [
  { id: 'low', label: 'Low' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'high', label: 'High' },
] as const

declare global {
  interface Window {
    __CONSUMER_REACT_VERSION__?: string
  }
}

export function ConsumerApp() {
  const [autoCompress, setAutoCompress] = React.useState(false)
  const [effort, setEffort] = React.useState('balanced')
  const [temperature, setTemperature] = React.useState(70)
  const [resetCount, setResetCount] = React.useState(0)

  React.useEffect(() => {
    window.__CONSUMER_REACT_VERSION__ = React.version
  }, [])

  const handleReset = () => {
    setAutoCompress(false)
    setEffort('balanced')
    setTemperature(70)
    setResetCount((count) => count + 1)
  }

  return (
    <main style={{ maxWidth: 640, margin: '24px auto', padding: '0 16px' }}>
      <h1>@dsh-tavern/ui Consumer Matrix</h1>
      <output data-testid="react-version">{React.version}</output>
      <output data-testid="state-summary">
        {`auto:${autoCompress ? 'on' : 'off'}|effort:${effort}|temp:${temperature}|resets:${resetCount}`}
      </output>

      <Section title="Context Settings" variant="settings">
        <SettingRow
          title="Auto compress"
          description="Compress long conversation history automatically"
        >
          <Switch
            checked={autoCompress}
            onCheckedChange={setAutoCompress}
            label="Auto compress"
          />
        </SettingRow>

        <SettingRow
          title="Reasoning effort"
          description="Control depth of background reasoning"
        >
          <Select
            label="Reasoning effort"
            value={effort}
            onValueChange={setEffort}
            options={EFFORT_OPTIONS}
          />
        </SettingRow>

        <SettingRow
          title="Temperature"
          description="Adjust response randomness via keyboard slider"
        >
          <Slider
            label="Temperature"
            value={temperature}
            onValueChange={setTemperature}
            min={0}
            max={100}
            step={5}
            showValue
          />
        </SettingRow>

        <SettingRow
          title="Reset draft"
          description="Restore default setting values"
          onClick={handleReset}
          chevron
        />
      </Section>

      <div style={{ marginTop: 16 }}>
        <Button onClick={handleReset}>
          <Icon name="refresh" />
          Restore defaults
        </Button>
      </div>
    </main>
  )
}
