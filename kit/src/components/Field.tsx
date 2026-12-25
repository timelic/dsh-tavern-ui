import {
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useId,
  type ReactElement,
  type ReactNode,
} from 'react'
import { HelpTip } from './HelpTip'
import { cls } from '../utils'
import s from '../Tavern.module.css'

export type FieldContextValue = {
  id: string
  descriptionId?: string
  errorId?: string
  invalid: boolean
  disabled: boolean
  required: boolean
}

const FieldContext = createContext<FieldContextValue | null>(null)

export function useField(): FieldContextValue | null {
  return useContext(FieldContext)
}

export type FieldProps = {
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
  className?: string
}

/**
 * Form field primitive inspired by Base UI `Field`: automatically links `htmlFor`,
 * `aria-describedby`, `aria-invalid`, and `aria-required` onto a single direct child
 * control (or exposes them via `useField()` for composite controls).
 */
export function Field({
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
}: FieldProps) {
  const autoId = useId()
  const id = customId ?? autoId
  const descriptionId = description ? `${id}-desc` : undefined
  const errorId = error ? `${id}-err` : undefined
  const invalid = Boolean(error)

  const describedBy = [errorId, descriptionId].filter(Boolean).join(' ') || undefined

  let control: ReactNode = children
  if (isValidElement(children)) {
    const child = children as ReactElement<Record<string, unknown>>
    const existingDescribedBy =
      typeof child.props['aria-describedby'] === 'string'
        ? child.props['aria-describedby']
        : undefined
    const mergedDescribedBy =
      [existingDescribedBy, describedBy].filter(Boolean).join(' ') || undefined

    control = cloneElement(child, {
      id: child.props.id ?? id,
      'aria-describedby': mergedDescribedBy,
      'aria-invalid': child.props['aria-invalid'] ?? (invalid || undefined),
      'aria-required': child.props['aria-required'] ?? (required || undefined),
      disabled: child.props.disabled ?? (disabled || undefined),
    })
  }

  return (
    <FieldContext.Provider value={{ id, descriptionId, errorId, invalid, disabled, required }}>
      <div
        className={cls(s.formField, className)}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        data-required={required || undefined}
      >
        <div className={s.formFieldHead}>
          <div className={s.formFieldLabelRow}>
            <label htmlFor={id} className={s.formFieldLabel}>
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
}
