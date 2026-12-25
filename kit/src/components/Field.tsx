import {
  Fragment,
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useId,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react'
import { HelpTip } from './HelpTip'
import { cls, mergeIds } from '../utils'
import s from './Field.module.css'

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

const FieldContext = createContext<FieldContextValue | null>(null)

export function useField(): FieldContextValue | null {
  return useContext(FieldContext)
}

/**
 * Resets an enclosing `FieldContext` to `null` for floating/nested sub-controls
 * (such as `Combobox`'s internal search box or controls inside a `Popover`).
 */
export function FieldReset({ children }: { children: ReactNode }) {
  return <FieldContext.Provider value={null}>{children}</FieldContext.Provider>
}

export type FieldProps = Omit<HTMLAttributes<HTMLDivElement>, 'id'> & {
  /** Visible label for the control. */
  label: string
  /** Optional `?` HelpTip beside the label. */
  help?: ReactNode
  /** Helper caption rendered beneath the control. */
  description?: ReactNode
  /** Validation error message; marks the control invalid and announces via `role="alert"`. */
  error?: ReactNode
  /** Mark the field as required. */
  required?: boolean
  /** Mark the field as disabled. */
  disabled?: boolean
  /** Custom control id (auto-generated when omitted). */
  id?: string
  /** Optional trailing content aligned with the label row (e.g. reset link or char counter). */
  extra?: ReactNode
  children: ReactNode
}

const NATIVE_CONTROL_TAGS = new Set(['input', 'textarea', 'select', 'button'])
const LAYOUT_COMPONENTS = new Set(['Stack', 'Inline', 'Grid'])

function shouldCloneControl(child: ReactElement): boolean {
  const { type } = child
  if (type === Fragment) return false
  if (typeof type === 'string') return NATIVE_CONTROL_TAGS.has(type)
  const displayName = (type as { displayName?: string }).displayName
  if (displayName && LAYOUT_COMPONENTS.has(displayName)) return false
  return true
}

/**
 * Form field primitive inspired by Base UI `Field`: exposes `id`, `labelId`,
 * `describedBy`, `invalid`, `disabled`, and `required` via `useField()` for
 * tavern controls (including when nested inside layout wrappers), and keeps a
 * `cloneElement` fallback for native inputs and upstream `@seekbuddy/dsh-ui` `Input`.
 */
export const Field = forwardRef<HTMLDivElement, FieldProps>(function Field(
  {
    label,
    help,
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
  const autoId = useId()
  const id = customId ?? autoId
  const labelId = `${id}-label`
  const descriptionId = description ? `${id}-desc` : undefined
  const errorId = error ? `${id}-err` : undefined
  const invalid = Boolean(error)

  const describedBy = mergeIds(errorId, descriptionId)

  let control: ReactNode = children
  if (isValidElement(children) && shouldCloneControl(children)) {
    const child = children as ReactElement<Record<string, unknown>>
    const existingDescribedBy =
      typeof child.props['aria-describedby'] === 'string'
        ? child.props['aria-describedby']
        : undefined
    const mergedDescribedBy = mergeIds(existingDescribedBy, describedBy)

    control = cloneElement(child, {
      id: child.props.id ?? id,
      'aria-describedby': mergedDescribedBy,
      'aria-invalid': child.props['aria-invalid'] ?? (invalid || undefined),
      'aria-required': child.props['aria-required'] ?? (required || undefined),
      disabled: child.props.disabled ?? (disabled || undefined),
    })
  }

  return (
    <FieldContext.Provider
      value={{ id, labelId, descriptionId, errorId, describedBy, invalid, disabled, required }}
    >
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
            <label
              id={labelId}
              htmlFor={id}
              className={s.formFieldLabel}
              onClick={(event) => {
                if (disabled) return
                const target = event.currentTarget.ownerDocument.getElementById(id)
                if (
                  target &&
                  target.getAttribute('aria-disabled') !== 'true' &&
                  !(
                    target instanceof HTMLInputElement ||
                    target instanceof HTMLTextAreaElement ||
                    target instanceof HTMLSelectElement ||
                    target instanceof HTMLButtonElement
                  )
                ) {
                  target.focus()
                }
              }}
            >
              {label}
              {required && (
                <span className={s.formFieldReq} aria-hidden="true">
                  *
                </span>
              )}
            </label>
            {help != null && <HelpTip label={`${label}说明`}>{help}</HelpTip>}
          </div>
          {extra != null && <div className={s.formFieldExtra}>{extra}</div>}
        </div>
        <div className={s.formFieldControl}>{control}</div>
        {error ? (
          <div id={errorId} className={s.formFieldError} role="alert">
            {error}
          </div>
        ) : null}
        {description ? (
          <div id={descriptionId} className={s.formFieldDesc}>
            {description}
          </div>
        ) : null}
      </div>
    </FieldContext.Provider>
  )
})
