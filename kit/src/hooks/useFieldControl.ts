import type { AriaAttributes } from 'react'
import { useField } from '../components/Field'
import { mergeIds } from '../utils'

type FieldAriaProps = Pick<
  AriaAttributes,
  'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid' | 'aria-required'
>

export type UseFieldControlOptions = FieldAriaProps & {
  id?: string
  disabled?: boolean
  label?: string
  /** Optional formatted `aria-label` override (e.g. triggers that include the active value). */
  ariaLabel?: string
  /** Control-local invalid state (e.g. `error` prop or draft validation error). */
  invalid?: boolean
  /** Additional description/error ID merged after user and `<Field>` `aria-describedby`. */
  describedBy?: string
}

export type UseFieldControlResult = {
  disabled: boolean
  invalid: boolean
  controlProps: FieldAriaProps & {
    id?: string
    'data-invalid'?: true
  }
  /** Label attributes for associated popup surfaces (`listbox` / `dialog`). */
  surfaceLabelProps: Pick<AriaAttributes, 'aria-label' | 'aria-labelledby'>
}

export function useFieldControl({
  id: idProp,
  disabled: disabledProp,
  label,
  ariaLabel: ariaLabelOverride,
  invalid: localInvalid = false,
  describedBy,
  'aria-label': ariaLabelProp,
  'aria-labelledby': ariaLabelledByProp,
  'aria-describedby': ariaDescribedByProp,
  'aria-invalid': ariaInvalidProp,
  'aria-required': ariaRequiredProp,
}: UseFieldControlOptions): UseFieldControlResult {
  const field = useField()

  const ariaInvalid = ariaInvalidProp ?? (localInvalid || field?.invalid ? true : undefined)
  const invalid = ariaInvalid !== undefined && ariaInvalid !== false && ariaInvalid !== 'false'
  const ariaLabelledBy = ariaLabelledByProp ?? (ariaLabelProp || label ? undefined : field?.labelId)

  return {
    disabled: disabledProp ?? field?.disabled ?? false,
    invalid,
    controlProps: {
      id: idProp || field?.id,
      'aria-label': ariaLabelOverride ?? ariaLabelProp ?? label,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': mergeIds(ariaDescribedByProp, field?.describedBy, describedBy),
      'aria-invalid': ariaInvalid,
      'aria-required': ariaRequiredProp ?? (field?.required || undefined),
      'data-invalid': invalid ? true : undefined,
    },
    surfaceLabelProps: {
      'aria-label': label ?? ariaLabelProp,
      'aria-labelledby': label || ariaLabelProp ? undefined : ariaLabelledBy,
    },
  }
}
