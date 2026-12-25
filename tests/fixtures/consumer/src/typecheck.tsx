import * as React from 'react'
import {
  Alert,
  Avatar,
  Button,
  ChipInput,
  ColorPicker,
  Combobox,
  ConfirmDialog,
  ContextMenu,
  DSH_FONT_SIZE_SPECS,
  Divider,
  Dropdown,
  ErrorBoundary,
  FailureNotice,
  Field,
  Grid,
  HelpTip,
  Icon,
  IconButton,
  Inline,
  InlineAdd,
  ListItem,
  Meter,
  NumberInput,
  PanelHeader,
  PanelSkeleton,
  Popover,
  Progress,
  PromptDialog,
  SearchInput,
  Section,
  Select,
  SettingRow,
  Skeleton,
  Slider,
  Stack,
  Switch,
  TavernUIProvider,
  Text,
  Textarea,
  tokens,
  useControllableState,
  useField,
  useFloating,
  useTavernLocale,
  useViewport,
  zhCN,
  type TavernUILocale,
  type TavernUIProviderProps,
} from '@dsh-tavern/ui'
import * as Icons from '@dsh-tavern/ui/icons'
import * as Theme from '@dsh-tavern/ui/theme'
import * as Markdown from '@dsh-tavern/ui/markdown'
import * as Blocks from '@dsh-tavern/ui/blocks'
import type { createHostUI, css, layeredCss, wrapLayer } from '@dsh-tavern/ui/host'

export function TypecheckSurface() {
  const [checked, setChecked] = React.useState(false)
  const [selected, setSelected] = React.useState('a')
  const [count, setCount] = React.useState<number | null>(2)
  const [query, setQuery] = React.useState('')
  const [chips, setChips] = React.useState<string[]>(['tag'])
  const [color, setColor] = React.useState<string | null>('#3b82f6')
  const [open, setOpen] = React.useState(false)
  const [slider, setSlider] = React.useState(50)
  const [controlled, setControlled] = useControllableState<string>({
    defaultValue: 'init',
  })

  const field = useField()
  const locale: TavernUILocale = useTavernLocale()
  const defaultLocale: TavernUILocale = zhCN
  const providerProps: TavernUIProviderProps = {
    locale: {
      confirm: 'OK',
      cancel: 'Cancel',
      helpLabel: (label) => `${label} help`,
      decreaseLabel: (label) => (label ? `Decrease ${label}` : 'Decrease'),
    },
    children: null,
  }
  const viewport = useViewport()
  const anchorRef = React.useRef<HTMLButtonElement>(null)
  const floatingRef = React.useRef<HTMLDivElement>(null)
  const floating = useFloating({ open, anchorRef, floatingRef })

  void field
  void locale
  void defaultLocale
  void providerProps
  void viewport
  void floating
  void controlled
  void setControlled

  return (
    <TavernUIProvider locale={{ confirm: 'OK', retry: 'Retry' }}>
      <TavernUIProvider locale={{ cancel: 'Cancel', closeAlert: 'Dismiss' }}>
        <ErrorBoundary message="Fallback">
      <Stack gap={12}>
        <PanelHeader title="Consumer Type Check" />
        <Section title="Settings" variant="settings">
          <SettingRow title="Switch">
            <Switch checked={checked} onChange={setChecked} label="Switch" />
          </SettingRow>
          <SettingRow title="Select">
            <Select
              label="Select"
              value={selected}
              onValueChange={setSelected}
              options={[
                { id: 'a', label: 'Alpha' },
                { id: 'b', label: 'Beta' },
              ]}
            />
          </SettingRow>
          <SettingRow title="Number">
            <NumberInput
              label="Number"
              value={count}
              onValueChange={setCount}
              min={0}
              max={10}
            />
          </SettingRow>
          <SettingRow title="Interactive" onClick={() => setOpen((v) => !v)} chevron />
        </Section>

        <Divider />

        <Field label="Notes" help="Help text" helpLabel="Notes help">
          <Textarea value={query} onChange={(e) => setQuery(e.target.value)} />
        </Field>
        <SearchInput
          label="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Slider label="Volume" value={slider} onValueChange={setSlider} />
        <ChipInput label="Tags" value={chips} onValueChange={setChips} />
        <Combobox
          label="Model"
          value={selected}
          onValueChange={setSelected}
          options={[{ value: 'a', label: 'Alpha' }]}
        />
        <ColorPicker label="Accent" value={color} onValueChange={setColor} />
        <Dropdown
          label="Actions"
          items={[{ id: '1', label: 'One' }]}
          onSelect={() => {}}
        />
        <Popover label="Details" open={open} onOpenChange={setOpen}>
          Body
        </Popover>
        <ConfirmDialog
          open={open}
          title="Confirm"
          closeLabel="Close"
          onConfirm={() => {}}
          onClose={() => setOpen(false)}
        />
        <PromptDialog
          open={open}
          title="Prompt"
          closeLabel="Close"
          onSubmit={() => {}}
          onClose={() => setOpen(false)}
        />
        <Alert tone="info" closable closeLabel="Dismiss" onClose={() => {}}>
          Alert
        </Alert>
        <FailureNotice message="Error" onRetry={() => {}} />
        <InlineAdd
          label="Add item"
          confirmLabel="Confirm add"
          cancelLabel="Cancel add"
          onConfirm={() => {}}
        />
        <ContextMenu
          label="Row actions"
          items={[{ id: 'copy', label: 'Copy', onSelect: () => {} }]}
        >
          <span>Right click target</span>
        </ContextMenu>
        <HelpTip label="Help">Tip</HelpTip>
        <Skeleton />
        <PanelSkeleton />
        <Progress label="Upload" value={50} />
        <Meter label="Quota" max={100} segments={[{ id: 'used', label: 'Used', value: 50 }]} />
        <Avatar name="Lin" />
        <ListItem title="Item" />
        <Inline gap={8}>
          <Text>Status</Text>
          <Button ref={anchorRef} onClick={() => {}}>
            <Icon name="check" />
            Save
          </Button>
          <IconButton name="settings" label="Settings" />
        </Inline>
        <Grid min={200} gap={12}>
          <div ref={floatingRef} />
        </Grid>
      </Stack>
    </ErrorBoundary>
      </TavernUIProvider>
    </TavernUIProvider>
  )
}

export type HostContractCheck = {
  createHostUI: typeof createHostUI
  css: typeof css
  layeredCss: typeof layeredCss
  wrapLayer: typeof wrapLayer
}

export const subpathReferences = {
  Icons,
  Theme,
  Markdown,
  Blocks,
  tokens,
  DSH_FONT_SIZE_SPECS,
}
