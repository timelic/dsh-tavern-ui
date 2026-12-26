import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import { cls } from '../utils'
import s from './Text.module.css'

export type TextVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'body'
  | 'bodyStrong'
  | 'secondary'
  | 'secondaryStrong'
  | 'caption'
  | 'captionStrong'
  | 'micro'
  | 'code'

export type TextTone =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'caption'
  | 'accent'
  | 'success'
  | 'warning'
  | 'error'

export type TextElement = 'span' | 'p' | 'div' | 'strong' | 'small' | 'code' | 'h1' | 'h2' | 'h3' | 'h4'

export type TextProps = HTMLAttributes<HTMLElement> & {
  as?: TextElement
  variant?: TextVariant
  tone?: TextTone
  preserveLines?: boolean
  truncate?: boolean
  tabular?: boolean
  children?: ReactNode
}

const variantClass: Record<TextVariant, string> = {
  display: s.textDisplay,
  title: s.textTitle,
  heading: s.textHeading,
  body: s.textBody,
  bodyStrong: s.textBodyStrong,
  secondary: s.textSecondary,
  secondaryStrong: s.textSecondaryStrong,
  caption: s.textCaption,
  captionStrong: s.textCaptionStrong,
  micro: s.textMicro,
  code: s.textCode,
}

const toneClass: Record<TextTone, string> = {
  primary: s.tonePrimary,
  secondary: s.toneSecondary,
  tertiary: s.toneTertiary,
  caption: s.toneCaption,
  accent: s.toneAccent,
  success: s.toneSuccess,
  warning: s.toneWarning,
  error: s.toneError,
}

export const Text = forwardRef<HTMLElement, TextProps>(function Text(
  {
    as,
    variant = 'body',
    tone = 'primary',
    preserveLines = false,
    truncate = false,
    tabular = false,
    className,
    children,
    ...rest
  },
  ref,
) {
  const Tag = as ?? (variant === 'code' ? 'code' : 'span')
  return (
    <Tag
      ref={ref as never}
      {...rest}
      className={cls(
        s.text,
        variantClass[variant],
        toneClass[tone],
        preserveLines && !truncate && s.preserveLines,
        truncate && s.textTruncate,
        tabular && s.textTabular,
        className,
      )}
    >
      {children}
    </Tag>
  )
})
