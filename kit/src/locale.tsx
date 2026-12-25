import { createContext, useContext, useMemo, type ReactNode } from 'react'

export type TavernUILocale = {
  /** Generic confirmation action label (e.g. ConfirmDialog, PromptDialog). */
  confirm: string
  /** Generic cancel action label (e.g. ConfirmDialog, PromptDialog, InlineAdd). */
  cancel: string
  /** Generic close action label (e.g. Dialog close button). */
  close: string
  /** Generic clear action label (e.g. SearchInput, Select search, unlabeled Combobox). */
  clear: string
  /** Generic retry action label (e.g. FailureNotice, ErrorBoundary). */
  retry: string

  /** Alert dismiss button accessible label. */
  closeAlert: string

  /** ConfirmDialog fallback error message when onConfirm rejects without a message. */
  operationFailed: string
  /** PromptDialog fallback error message when onSubmit rejects without a message. */
  saveFailed: string

  /** InlineAdd confirm button accessible label for a given item label. */
  confirmAction: (label: string) => string

  /** HelpTip default accessible label. */
  viewHelp: string
  /** Field / Section / SettingRow HelpTip accessible label for a given label or title. */
  helpLabel: (label: string) => string

  /** Select / Combobox default placeholder when no option is selected. */
  selectPlaceholder: string
  /** Select / Combobox default search input placeholder. */
  searchOptionsPlaceholder: string
  /** Select default empty state message when search matches nothing. */
  noMatchingItems: string
  /** Combobox default empty state message when search matches nothing. */
  noMatchingOptions: string
  /** Combobox clear button accessible label when a field label is present. */
  clearField: (label: string) => string

  /** NumberInput decrement button accessible label. */
  decreaseLabel: (label?: string) => string
  /** NumberInput increment button accessible label. */
  increaseLabel: (label?: string) => string

  /** ChipInput default input placeholder. */
  chipPlaceholder: string
  /** ChipInput remove chip button accessible label. */
  removeChip: (item: string) => string
  /** ChipInput create-new suggestion option label. */
  createChip: (value: string) => string

  /** ColorPicker default automatic color label. */
  colorAuto: string
  /** ColorPicker validation message when empty hex is submitted and allowAuto is false. */
  colorHexRequired: string
  /** ColorPicker validation message when hex does not match #RRGGBB. */
  colorHexInvalid: string
  /** ColorPicker swatch palette group accessible label. */
  colorPaletteLabel: string
  /** ColorPicker hex input accessible label. */
  colorHexLabel: (label?: string) => string
  /** ColorPicker trigger accessible label combining field label and current/auto value. */
  colorTriggerLabel: (label: string, value: string) => string
  /** ColorPicker screen eye-dropper button title and accessible label. */
  pickColorFromScreen: string

  /** ErrorBoundary default fallback summary message. */
  errorBoundaryMessage: string
  /** PanelSkeleton default accessible loading status label. */
  loading: string
  /** PanelSkeleton elapsed-seconds hint text. */
  loadingElapsed: (label: string, seconds: number) => string
}

export const zhCN: TavernUILocale = Object.freeze({
  confirm: '确认',
  cancel: '取消',
  close: '关闭',
  clear: '清除',
  retry: '重试',

  closeAlert: '关闭提示',

  operationFailed: '操作失败，请稍后重试',
  saveFailed: '保存失败，请稍后重试',

  confirmAction: (label: string) => `确认${label}`,

  viewHelp: '查看说明',
  helpLabel: (label: string) => `${label}说明`,

  selectPlaceholder: '请选择',
  searchOptionsPlaceholder: '搜索选项…',
  noMatchingItems: '没有匹配项',
  noMatchingOptions: '没有匹配的选项',
  clearField: (label: string) => `清除${label}`,

  decreaseLabel: (label?: string) => (label ? `减少${label}` : '减少'),
  increaseLabel: (label?: string) => (label ? `增加${label}` : '增加'),

  chipPlaceholder: '输入后回车添加…',
  removeChip: (item: string) => `移除 ${item}`,
  createChip: (value: string) => `新建「${value}」`,

  colorAuto: '自动',
  colorHexRequired: '请输入 #RRGGBB',
  colorHexInvalid: '格式需为 #RRGGBB',
  colorPaletteLabel: '常用颜色',
  colorHexLabel: (label?: string) => (label ? `${label}色值` : '十六进制色值'),
  colorTriggerLabel: (label: string, value: string) => `${label}：${value}`,
  pickColorFromScreen: '从屏幕取色',

  errorBoundaryMessage: '这一项暂时无法显示',
  loading: '正在载入…',
  loadingElapsed: (label: string, seconds: number) => `${label} ${seconds} 秒`,
})

const TavernLocaleContext = createContext<TavernUILocale>(zhCN)

export type TavernUIProviderProps = {
  locale?: Partial<TavernUILocale>
  children: ReactNode
}

function mergeLocale(
  base: TavernUILocale,
  override?: Partial<TavernUILocale>,
): TavernUILocale {
  if (!override) return base
  let merged: Record<string, unknown> | null = null
  for (const key of Object.keys(override) as (keyof TavernUILocale)[]) {
    if (!Object.hasOwn(zhCN, key)) continue
    const value = override[key]
    if (value !== undefined && !Object.is(value, base[key])) {
      if (!merged) merged = { ...base }
      merged[key] = value
    }
  }
  return (merged as TavernUILocale | null) ?? base
}

export function TavernUIProvider({ locale, children }: TavernUIProviderProps) {
  const parent = useContext(TavernLocaleContext)
  const merged = useMemo(() => mergeLocale(parent, locale), [parent, locale])
  return <TavernLocaleContext.Provider value={merged}>{children}</TavernLocaleContext.Provider>
}

export function useTavernLocale(): TavernUILocale {
  return useContext(TavernLocaleContext)
}
