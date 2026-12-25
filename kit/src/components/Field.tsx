import {
  Fragment,
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useId,
  useMemo,
  type AriaAttributes,
  type HTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import { Input as UpstreamInput } from '@seekbuddy/dsh-ui'
import { HelpTip } from './HelpTip'
import { useTavernLocale } from '../locale'
import { cls, mergeIds } from '../utils'
import s from './Field.module.css'

export type FieldControlBindingProps = {
  id: string
  disabled?: boolean
  'aria-describedby'?: string
  'aria-invalid'?: AriaAttributes['aria-invalid']
  'aria-required'?: AriaAttributes['aria-required']
  'aria-labelledby'?: string
  'aria-disabled'?: AriaAttributes['aria-disabled']
  'data-invalid'?: true
  'data-disabled'?: true
  'data-required'?: true
}

type ControlInputProps = Partial<
  Omit<FieldControlBindingProps, 'data-invalid' | 'data-disabled' | 'data-required'>
> & {
  label?: unknown
  'aria-label'?: string
  'data-invalid'?: boolean | string
  'data-disabled'?: boolean | string
  'data-required'?: boolean | string
}

export type FieldContextValue = {
  id: string
  labelId: string
  descriptionId?: string
  errorId?: string
  describedBy?: string
  invalid: boolean
  disabled: boolean
  required: boolean
}

export type FieldResetProps = { children: ReactNode }

export type FieldControlProps = {
  children: ReactElement | ((props: FieldControlBindingProps) => ReactNode)
}

export type FieldProps = Omit<HTMLAttributes<HTMLDivElement>, 'id'> & {
  label: string
  help?: ReactNode
  helpLabel?: string
  description?: ReactNode
  error?: ReactNode
  required?: boolean
  disabled?: boolean
  id?: string
  extra?: ReactNode
  children: ReactNode
}

const FieldContext = createContext<FieldContextValue | null>(null)

export function useField(): FieldContextValue | null {
  return useContext(FieldContext)
}

/** Resets enclosing `FieldContext` to `null` to isolate secondary or floating sub-controls. */
export function FieldReset({ children }: FieldResetProps) {
  return <FieldContext.Provider value={null}>{children}</FieldContext.Provider>
}

const NATIVE_CONTROL_TAGS = new Set(['input', 'textarea', 'select', 'button'])
const NATIVE_DISABLEABLE_TAGS = new Set([
  'input', 'textarea', 'select', 'button', 'fieldset', 'optgroup', 'option',
])

function readNonEmptyId(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

function isDirectBindableControl(child: ReactElement): boolean {
  return typeof child.type === 'string'
    ? NATIVE_CONTROL_TAGS.has(child.type)
    : child.type === UpstreamInput
}

function getDirectControlId(children: ReactNode): string | undefined {
  if (!isValidElement(children)) return undefined
  const { type, props } = children as ReactElement<Record<string, unknown>>
  if (type === FieldControl) {
    return isValidElement(props.children)
      ? readNonEmptyId((props.children.props as Record<string, unknown>).id)
      : undefined
  }
  if (typeof type === 'string') {
    return NATIVE_CONTROL_TAGS.has(type) ? readNonEmptyId(props.id) : undefined
  }
  if (type === Fragment || type === FieldReset) return undefined
  return readNonEmptyId(props.id)
}

function buildBindingProps(
  field: FieldContextValue,
  userProps: ControlInputProps | undefined,
  allowNativeDisabled: boolean,
  includeLabelledBy: boolean,
): Record<string, unknown> {
  const invalid = userProps?.['aria-invalid'] ?? (field.invalid || undefined)
  const required = userProps?.['aria-required'] ?? (field.required || undefined)
  const disabled = userProps?.disabled ?? (field.disabled || undefined)
  const hasOwnLabel =
    userProps?.['aria-labelledby'] !== undefined ||
    userProps?.['aria-label'] !== undefined ||
    userProps?.label !== undefined

  const nextProps: Record<string, unknown> = {
    id: readNonEmptyId(userProps?.id) ?? field.id,
    'aria-describedby': mergeIds(
      typeof userProps?.['aria-describedby'] === 'string' ? userProps['aria-describedby'] : undefined,
      field.describedBy,
    ),
    'aria-invalid': invalid,
    'aria-required': required,
  }

  if (userProps?.['aria-labelledby'] !== undefined) {
    nextProps['aria-labelledby'] = userProps['aria-labelledby']
  } else if (includeLabelledBy && !hasOwnLabel) {
    nextProps['aria-labelledby'] = field.labelId
  }

  if (allowNativeDisabled) {
    nextProps.disabled = disabled
  } else {
    const ariaDisabled = userProps?.['aria-disabled'] ?? (field.disabled || undefined)
    if (ariaDisabled !== undefined) nextProps['aria-disabled'] = ariaDisabled
  }

  if (userProps?.['data-invalid'] === undefined && (invalid === true || invalid === 'true')) {
    nextProps['data-invalid'] = true
  }
  if (userProps?.['data-disabled'] === undefined && Boolean(disabled)) {
    nextProps['data-disabled'] = true
  }
  if (userProps?.['data-required'] === undefined && (required === true || required === 'true')) {
    nextProps['data-required'] = true
  }

  return nextProps
}

/** Explicit primary control binder for nested or custom controls inside `<Field>`. */
export function FieldControl({ children }: FieldControlProps) {
  const field = useField()
  if (!field) return <>{typeof children === 'function' ? children({ id: '' }) : children}</>

  if (typeof children === 'function') {
    const props = buildBindingProps(field, undefined, true, true) as FieldControlBindingProps
    return <>{children(props)}</>
  }

  if (!isValidElement(children)) return <>{children}</>

  const child = children as ReactElement<ControlInputProps>
  const isHostElement = typeof child.type === 'string'
  const allowNativeDisabled = !isHostElement || NATIVE_DISABLEABLE_TAGS.has(child.type as string)
  const includeLabelledBy = isHostElement
    ? !NATIVE_CONTROL_TAGS.has(child.type as string)
    : child.type !== UpstreamInput

  return cloneElement(child, buildBindingProps(field, child.props, allowNativeDisabled, includeLabelledBy))
}

/**
 * Form field primitive with an explicit single-control contract:
 * - Direct native controls and upstream `@seekbuddy/dsh-ui` `Input` bind directly and preserve explicit `id`.
 * - Kit controls consume `useField()` via React context (including inside layout wrappers such as `Stack`).
 * - Nested native/custom primary controls bind via `<Field.Control>` (pass custom IDs on `<Field id>`),
 *   and secondary or floating controls isolate via `<Field.Reset>`.
 */
const FieldRoot = forwardRef<HTMLDivElement, FieldProps>(function Field(
  {
    label,
    help,
    helpLabel,
    description,
    error,
    required = false,
    disabled = false,
    id: customId,
    extra,
    children,
    className,
    ...rest
  },
  ref,
) {
  const locale = useTavernLocale()
  const resolvedHelpLabel = helpLabel ?? locale.helpLabel(label)
  const autoId = useId()
  const baseId = customId ?? autoId
  const id = getDirectControlId(children) ?? baseId
  const labelId = `${baseId}-label`
  const descriptionId = description ? `${baseId}-desc` : undefined
  const errorId = error ? `${baseId}-err` : undefined
  const invalid = Boolean(error)
  const describedBy = mergeIds(errorId, descriptionId)

  const contextValue = useMemo<FieldContextValue>(
    () => ({ id, labelId, descriptionId, errorId, describedBy, invalid, disabled, required }),
    [id, labelId, descriptionId, errorId, describedBy, invalid, disabled, required],
  )

  const control =
    isValidElement(children) && isDirectBindableControl(children)
      ? cloneElement(
          children as ReactElement<ControlInputProps>,
          buildBindingProps(contextValue, (children as ReactElement<ControlInputProps>).props, true, false),
        )
      : children

  function handleLabelClick(event: MouseEvent<HTMLLabelElement>) {
    if (disabled) return
    const target = event.currentTarget.ownerDocument.getElementById(id)
    if (!target || target.getAttribute('aria-disabled') === 'true') return
    if (NATIVE_CONTROL_TAGS.has(target.tagName.toLowerCase())) return
    target.focus()
  }

  return (
    <div
      ref={ref}
      {...rest}
      className={cls(s.formField, className)}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      data-required={required || undefined}
    >
      <div className={s.formFieldHead}>
        <div className={s.formFieldLabelRow}>
          <label id={labelId} htmlFor={id} className={s.formFieldLabel} onClick={handleLabelClick}>
            {label}
            {required && <span className={s.formFieldReq} aria-hidden="true">*</span>}
          </label>
          {help != null && <HelpTip label={resolvedHelpLabel}>{help}</HelpTip>}
        </div>
        {extra != null && <div className={s.formFieldExtra}>{extra}</div>}
      </div>
      <FieldContext.Provider value={contextValue}>
        <div className={s.formFieldControl}>{control}</div>
      </FieldContext.Provider>
      {error ? <div id={errorId} className={s.formFieldError} role="alert">{error}</div> : null}
      {description ? <div id={descriptionId} className={s.formFieldDesc}>{description}</div> : null}
    </div>
  )
})

export const Field = Object.assign(FieldRoot, {
  Control: FieldControl,
  Reset: FieldReset,
})
