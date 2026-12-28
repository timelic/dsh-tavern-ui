// @dsh-tavern/ui v0.2 — self-owned, zero-external-UI-dependency React component library.

// Basic primitives
export {
  Icon,
  registerIcons,
  iconNames,
  iconPath,
  type IconName,
  type BuiltinIconName,
  type IconProps,
} from './components/Icon'
export {
  Button,
  IconButton,
  type ButtonProps,
  type ButtonSize,
  type ButtonVariant,
  type IconButtonProps,
} from './components/Button'
export {
  Input,
  NativeSelect,
  type NativeSelectProps,
  SearchInput,
  Textarea,
  type InputProps,
  type SearchInputProps,
  type TextareaProps,
} from './components/Input'
export { Switch, type SwitchProps } from './components/Switch'
export { Checkbox, type CheckboxProps } from './components/Checkbox'
export { Badge, type BadgeProps } from './components/Badge'
export { Card, type CardProps } from './components/Card'
export { Spinner, type SpinnerProps } from './components/Spinner'
export { Avatar, type AvatarProps, type AvatarSize, type AvatarShape } from './components/Avatar'
export { Text, type TextProps, type TextVariant, type TextTone, type TextElement } from './components/Text'
export { Slider, type SliderProps } from './components/Slider'
export { NumberInput, type NumberInputProps } from './components/NumberInput'
export { Progress, Meter, type ProgressProps, type ProgressTone, type MeterProps, type MeterSegment } from './components/Progress'
export {
  Skeleton,
  PanelSkeleton,
  type SkeletonProps,
  type PanelSkeletonProps,
  type PanelSkeletonShape,
} from './components/Skeleton'

// Overlays, dialogs, sheets, menus & selections
export { Dialog, type DialogProps } from './components/Dialog'
export { Sheet, type SheetProps } from './components/Sheet'
export {
  ConfirmDialog,
  PromptDialog,
  type ConfirmDialogProps,
  type PromptDialogProps,
} from './components/ConfirmDialog'
export { Menu, type MenuItemEntry, type MenuProps } from './components/Menu'
export { Dropdown, type DropdownProps } from './components/Dropdown'
export { Select, type SelectOption, type SelectProps } from './components/Select'
export { Popover, type PopoverProps, type PopoverTriggerProps } from './components/Popover'
export { Combobox, type ComboboxOption, type ComboboxProps } from './components/Combobox'
export { ChipInput, type ChipInputProps } from './components/ChipInput'
export { ColorPicker, DEFAULT_COLOR_SWATCHES, type ColorPickerProps } from './components/ColorPicker'
export {
  ContextMenu,
  useContextMenu,
  type ContextMenuItem,
  type ContextMenuProps,
  type UseContextMenuOptions,
} from './components/ContextMenu'
export { Tooltip, type TooltipProps } from './components/Tooltip'
export { HelpTip, type HelpTipProps } from './components/HelpTip'
export { InlineEdit, type InlineEditProps } from './components/InlineEdit'
export { InlineAdd, type InlineAddProps } from './components/InlineAdd'
export { ActionInput, type ActionInputProps } from './components/ActionInput'
export { SelectionBar, type SelectionBarProps } from './components/SelectionBar'

// Navigation & feedback
export { Tabs, type TabItem, type TabsProps } from './components/Tabs'
export {
  Segmented,
  type SegmentedOption,
  type SegmentedProps,
} from './components/Segmented'
export { Alert, type AlertProps } from './components/Alert'
export { Toast, ToastViewport, type ToastProps, type ToastEntry, type ToastViewportProps } from './components/Toast'
export { FailureNotice, useRetryNotice, type FailureNoticeProps } from './components/FailureNotice'
export { ErrorBoundary, type ErrorBoundaryProps } from './components/ErrorBoundary'
export { EmptyState, type EmptyStateProps } from './components/EmptyState'

// Page layout & Tavern workbench skeletons
export { Stack, ScrollStack, Inline, Grid, PanelPage, Divider, spacing, type Space, type LayoutProps } from './components/Layout'
export {
  Section,
  SettingRow,
  PanelHeader,
  type SectionProps,
  type SettingRowProps,
  type PanelHeaderProps,
} from './components/Section'
export { SubpageHeader, type SubpageHeaderProps } from './components/SubpageHeader'
export { Toolbar, type ToolbarProps } from './components/Toolbar'
export { MasterDetail, type MasterDetailProps } from './components/MasterDetail'
export { List, ListRow, type ListProps, type ListRowProps } from './components/List'
export { ListItem, type ListItemProps } from './components/ListItem'
export { Link, type LinkProps } from './components/Link'
export { IconBadge, type IconBadgeProps, type IconBadgeTone } from './components/IconBadge'
export { Field, FieldReset, useField, type FieldProps, type FieldContextValue } from './components/Field'
export {
  useListReorder,
  reorderItems,
  type UseListReorderOptions,
  type ReorderRowProps,
} from './components/useListReorder'

// Overlay infrastructure, hooks, provider, locale & tokens
export { Portal, PortalContainerProvider, usePortalContainer, type PortalProps } from './overlay/Portal'
export {
  ESCAPE_OWNER_ATTR,
  pushOverlay,
  isTopOverlay,
  closeTopOverlay,
  getOverlayCount,
  getOverlayRegistry,
  type OverlayEntry,
  type OverlayCloseReason,
} from './overlay/OverlayStack'
export { useFocusTrap } from './overlay/FocusTrap'
export {
  useControllableState,
  type UseControllableStateOptions,
} from './hooks/useControllableState'
export {
  computeFloatingPosition,
  useFloating,
  type FloatingSide,
  type FloatingAlign,
  type FloatingOptions,
  type FloatingResult,
  type UseFloatingOptions,
  type AnchorPoint,
} from './hooks/useFloating'
export {
  BREAKPOINTS,
  getViewportState,
  useViewport,
  type ViewportTier,
  type ViewportState,
} from './hooks/useViewport'
export { useTavernLocale, zhCN, type TavernUILocale } from './locale'
export {
  TavernUIProvider,
  useTavernUI,
  useConfirm,
  usePrompt,
  useToast,
  type TavernUIProviderProps,
  type TavernUIController,
  type ConfirmOptions,
  type ConfirmResult,
  type PromptOptions,
  type ToastOptions,
} from './provider'
export { tokens, type DesignTokens } from './tokens'
export {
  cls,
  focusWithoutRing,
  isMobileDevice,
  writeClipboard,
  useClipboardCopy,
  fileSizeText,
} from './utils'
export { MediaSummary, type MediaSummaryProps } from './components/MediaSummary'
export { ActionDock } from './components/Layout'
export { DisclosureRow, type DisclosureRowProps } from './components/DisclosureRow'

export { NavigationRow, type NavigationRowProps } from './components/NavigationRow'
export { tavernIconNames, type TavernIconName } from './components/TavernMenuPaths'
