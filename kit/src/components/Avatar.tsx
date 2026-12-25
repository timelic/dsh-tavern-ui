import { forwardRef, useEffect, useState, type HTMLAttributes, type ReactNode } from 'react'
import { cls } from '../utils'
import s from './Avatar.module.css'

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type AvatarShape = 'circle' | 'rounded'

export type AvatarProps = HTMLAttributes<HTMLSpanElement> & {
  /** Image URL for character portrait or user avatar. */
  src?: string
  /** Accessible alt text; also used to derive fallback initial when `fallback` is omitted. */
  name: string
  /** Custom fallback node (text or icon) shown when `src` is missing or fails to load. */
  fallback?: ReactNode
  size?: AvatarSize
  shape?: AvatarShape
  /** Optional subtle hairline border for portraits on matching backgrounds. */
  bordered?: boolean
  className?: string
}

function deriveInitial(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return '?'
  const parts = trimmed.split(/\s+/)
  if (parts.length >= 2 && /^[a-z0-9]/i.test(parts[0]) && /^[a-z0-9]/i.test(parts[1])) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return Array.from(trimmed)[0]?.toUpperCase() ?? '?'
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  {
    src,
    name,
    fallback,
    size = 'md',
    shape = 'circle',
    bordered = true,
    className,
    role,
    'aria-label': ariaLabel,
    ...rest
  },
  ref,
) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  const showImage = Boolean(src) && !failed

  return (
    <span
      ref={ref}
      {...rest}
      className={cls(
        s.avatar,
        shape === 'rounded' && s.avatarRounded,
        bordered && s.avatarBordered,
        className,
      )}
      data-size={size}
      role={role ?? (showImage ? undefined : 'img')}
      aria-label={ariaLabel ?? (showImage ? undefined : name)}
    >
      {showImage ? (
        <img
          src={src}
          alt={name}
          className={s.avatarImg}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className={s.avatarFallback} aria-hidden="true">
          {fallback ?? deriveInitial(name)}
        </span>
      )}
    </span>
  )
})
