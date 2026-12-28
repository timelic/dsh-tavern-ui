import { outlinePaths } from './OutlinePaths'
import type { ReactNode } from 'react'
import { tavernGlyphs, type TavernIconName } from './TavernGlyphs'
import { cls } from '../utils'
import s from './Icon.module.css'

// Closed circles keep the dot diameter independent of outline stroke weight.
function dotPath(radius: number, centers: [number, number][]) {
  const arc = `a${radius} ${radius} 0 1 0`
  return centers.map(([x, y]) => `M${x - radius} ${y}${arc} ${2 * radius} 0${arc} ${-2 * radius} 0Z`).join('')
}

/**
 * Self-contained SVG icon paths (16x16 viewBox, 1.5px stroke, rounded caps/joins).
 * Zero runtime dependency on DSH host icon exports.
 */
const basePaths = {
  search: 'M7.25 12.5a5.25 5.25 0 1 0 0-10.5 5.25 5.25 0 0 0 0 10.5ZM11.2 11.2l2.8 2.8',
  plus: 'M8 3.25v9.5M3.25 8h9.5',
  minus: 'M3.25 8h9.5',
  check: 'M3.25 8.5 6.5 11.75 12.75 4.75',
  close: 'M4 4l8 8M12 4l-8 8',
  closeCircle: 'M8 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM6 6l4 4M10 6l-4 4',
  settings: 'M8 10.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5ZM8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.6 3.6l1.05 1.05M11.35 11.35l1.05 1.05M12.4 3.6l-1.05 1.05M4.65 11.35 3.6 12.4',
  down: 'M4.25 6.25 8 10l3.75-3.75',
  up: 'M4.25 9.75 8 6l3.75 3.75',
  left: 'M9.75 4.25 6 8l3.75 3.75',
  right: 'M6.25 4.25 10 8l-3.75 3.75',
  arrowLeft: 'M13 8H3.5M7.25 4.25 3.5 8l3.75 3.75',
  arrowRight: 'M3 8h9.5M8.75 4.25 12.5 8l-3.75 3.75',
  arrowUp: 'M8 13V3.5M4.25 7.25 8 3.5l3.75 3.75',
  arrowDown: 'M8 3v9.5M4.25 8.75 8 12.5l3.75-3.75',
  edit: 'M10.75 2.75a1.5 1.5 0 0 1 2.12 2.12L6 11.75 2.75 12.75l1-3.25 7-6.75Z',
  copy: 'M5.5 5.5h7a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-6.5a1 1 0 0 1 1-1ZM3.5 10.5H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h6.5a1 1 0 0 1 1 1v.5',
  refresh: 'M13.25 8a5.25 5.25 0 1 1-1.35-3.5M13.25 2.75v2.75H10.5',
  reset: 'M3.2 6.5A5 5 0 1 1 3.5 10M3 3v3.5h3.5',
  trash: 'M3 4.5h10M6 4.5V3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M4.5 4.5l.6 8.25a1 1 0 0 0 1 .95h3.8a1 1 0 0 0 1-.95l.6-8.25',
  warning: 'M8 2.5 14 13H2L8 2.5ZM8 6.5v3M8 11.25h.01',
  error: 'M8 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM8 5v3.5M8 11h.01',
  success: 'M8 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM5.5 8.25 7.25 10 10.75 6.25',
  info: 'M8 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM8 7.5v3.5M8 5.25h.01',
  help: 'M8 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM6.25 6.25a1.85 1.85 0 0 1 3.5.75c0 1.25-1.75 1.4-1.75 2.5M8 11.5h.01',
  sparkle: 'M8 2 9.4 6.6 14 8 9.4 9.4 8 14 6.6 9.4 2 8l4.6-1.4L8 2Z',
  book: 'M3 3.25A1.25 1.25 0 0 1 4.25 2H12.5a.75.75 0 0 1 .75.75v10.5a.75.75 0 0 1-.75.75H4.25A1.25 1.25 0 0 1 3 12.75V3.25ZM3 11.5h10.25',
  upload: 'M8 10.5V3M4.75 6.25 8 3l3.25 3.25M2.75 11.5v1a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1v-1',
  download: 'M8 3v7.5M4.75 7.25 8 10.5l3.25-3.25M2.75 11.5v1a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1v-1',
  more: dotPath(1.375, [[3,8],[8,8],[13,8]]),
  moreVertical: dotPath(1.375, [[8,3],[8,8],[8,13]]),
  play: 'M5 3.5 12.5 8 5 12.5V3.5Z',
  pause: 'M5.5 3.5v9M10.5 3.5v9',
  stop: 'M4.5 4.5h7v7h-7z',
  sliders: 'M2.75 4.75h10.5M2.75 8h10.5M2.75 11.25h10.5M5.75 3.25v3M10.25 6.5v3M6.75 9.75v3',
  checklist: 'M3 4.5 4.25 5.75 6.25 3.5M8 4.75h5M3 8.5 4.25 9.75 6.25 7.5M8 8.75h5M8 12.75h5M3.5 12.75h2',
  drag: dotPath(1.25, [[5.5,3],[10.5,3],[5.5,8],[10.5,8],[5.5,13],[10.5,13]]),
  eye: 'M1.75 8S4.25 3.75 8 3.75 14.25 8 14.25 8 11.75 12.25 8 12.25 1.75 8 1.75 8ZM8 9.75a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5Z',
  eyeOff: 'M2.25 2.25l11.5 11.5M6.6 6.6a1.75 1.75 0 0 0 2.8 2.8M3.7 5.5C2.5 6.6 1.75 8 1.75 8s2.5 4.25 6.25 4.25c1.1 0 2.1-.3 3-.8M6.5 3.95c.48-.13.98-.2 1.5-.2 3.75 0 6.25 4.25 6.25 4.25s-.65 1.1-1.75 2.15',
  folderOpen: 'M1.5 12V3.5h5L8 5h5v2M1.5 12l2-5h11l-2 5.5H2Z',
  newChat: 'M3 11.5a6 6 0 1 1 2 1.7L2 14l1-2.5ZM5.5 8h5M8 5.5v5',
  folder: 'M2 4.25A1.25 1.25 0 0 1 3.25 3h3l1.5 1.5h5A1.25 1.25 0 0 1 14 5.75v6A1.25 1.25 0 0 1 12.75 13h-9.5A1.25 1.25 0 0 1 2 11.75v-7.5Z',
  file: 'M4 2.5h5.25L12.5 5.75v7.75a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1ZM9 2.5v3.5h3.5',
  link: 'M6.5 9.5l3-3M5.25 11.75a2.5 2.5 0 0 1 0-3.54l1.5-1.5a2.5 2.5 0 0 1 3.54 0M10.75 4.25a2.5 2.5 0 0 1 0 3.54l-1.5 1.5a2.5 2.5 0 0 1-3.54 0',
  externalLink: 'M9.5 2.75h3.75V6.5M13 3 7.5 8.5M12.25 9.25v3a1 1 0 0 1-1 1h-7.5a1 1 0 0 1-1-1v-7.5a1 1 0 0 1 1-1h3',
  lock: 'M4.5 7.25V5.5a3.5 3.5 0 1 1 7 0v1.75M3.5 7.25h9a1 1 0 0 1 1 1v4.5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-4.5a1 1 0 0 1 1-1Z',
  unlock: 'M5 7.25V5.5a3.25 3.25 0 0 1 6.15-1.5M3.5 7.25h9a1 1 0 0 1 1 1v4.5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-4.5a1 1 0 0 1 1-1Z',
  user: 'M8 8a2.75 2.75 0 1 0 0-5.5A2.75 2.75 0 0 0 8 8ZM3 13.5a5 5 0 0 1 10 0',
  users: 'M6 7.75a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5ZM10.75 8.25a1.75 1.75 0 1 0 0-3.5M2.25 13.25a3.75 3.75 0 0 1 7.5 0M10.25 13.25a3 3 0 0 1 3.5-2.95',
  image: 'M3 3.5h10a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1ZM6 6.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM2.5 11.5l3.25-3.25 2.25 2.25 2.25-2.25 3.25 3.25',
  volume: 'M3 6.25h2.5L9 3.5v9L5.5 9.75H3v-3.5ZM11.25 5.5a3.5 3.5 0 0 1 0 5M12.75 4a5.75 5.75 0 0 1 0 8',
  volumeMute: 'M3 6.25h2.5L9 3.5v9L5.5 9.75H3v-3.5ZM11.25 6.25l3 3.5M14.25 6.25l-3 3.5',
  music: 'M6 11.75V4.5l7-1.5v7.25M6 11.75a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM13 10.25a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z',
  mic: 'M8 10a2.25 2.25 0 0 0 2.25-2.25V4.5a2.25 2.25 0 1 0-4.5 0v3.25A2.25 2.25 0 0 0 8 10ZM4 7.75a4 4 0 0 0 8 0M8 11.75v2M5.75 13.75h4.5',
  globe: 'M8 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM2.25 8h11.5M8 2c1.65 1.75 2.5 3.8 2.5 6S9.65 12.25 8 14c-1.65-1.75-2.5-3.8-2.5-6S6.35 3.75 8 2Z',
  code: 'M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5M9 3.5 7 12.5',
  terminal: 'M2.5 3.5h11a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1ZM4.5 6.5 6.75 8.5 4.5 10.5M8.5 10.5h3',
  filter: 'M2.5 3.5h11L9.25 8.5v4l-2.5 1v-5L2.5 3.5Z',
  sort: 'M5 3.5v9M5 12.5 3 10.5M5 12.5l2-2M11 12.5v-9M11 3.5 9 5.5M11 3.5l2 2',
  tag: 'M2.5 8.25V3.5a1 1 0 0 1 1-1h4.75l5.25 5.25a1 1 0 0 1 0 1.41l-3.34 3.34a1 1 0 0 1-1.41 0L2.5 8.25ZM5.5 5.5h.01',
  star: 'M8 2.25l1.75 3.55 3.92.57-2.83 2.76.67 3.9L8 11.2l-3.51 1.83.67-3.9-2.83-2.76 3.92-.57L8 2.25Z',
  pin: 'M9.75 2.75 13.25 6.25l-2 2-1 3-4.5-4.5 3-1 1-3ZM5.75 10.25 2.75 13.25',
  layers: 'M8 2.5 13.75 5.75 8 9 2.25 5.75 8 2.5ZM2.25 8.25 8 11.5l5.75-3.25M2.25 10.75 8 14l5.75-3.25',
  inbox: 'M2.75 8.75 4.25 3.5h7.5l1.5 5.25v3.5a1 1 0 0 1-1 1h-8.5a1 1 0 0 1-1-1v-3.5Zm0 0h3.25l1 1.5h2l1-1.5h3.25',
  hash: 'M6.25 2.75 4.75 13.25M11.25 2.75 9.75 13.25M2.75 6h10.5M2.25 10h10.5',
  puzzle: 'M6.5 2.75a1.5 1.5 0 0 1 3 0V4h2.25a1 1 0 0 1 1 1v2.25h1.25a1.5 1.5 0 0 1 0 3h-1.25v2.25a1 1 0 0 1-1 1H9.5v-1.25a1.5 1.5 0 0 0-3 0v1.25H4.25a1 1 0 0 1-1-1V10.25H2a1.5 1.5 0 0 1 0-3h1.25V5a1 1 0 0 1 1-1H6.5V2.75Z',
  branch: 'M5 3.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM11 4.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM5 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM5 6.5v4M11 7.5c0 2.5-2.5 3-6 3',
  history: 'M3.25 8a4.75 4.75 0 1 0 1.4-3.35L3 6.25M3 3.25v3h3M8 5.25V8l2 1.25',
  phone: 'M5 2.25h6a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9.5a1 1 0 0 1 1-1ZM7.25 11.5h1.5',
  monitor: 'M2.5 3h11a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM6 13.5h4M8 11.5v2',
  sidebar: 'M2.5 3h11a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM6 3v10',
  expand: 'M9.75 2.75h3.5v3.5M6.25 13.25h-3.5v-3.5M13.25 2.75 9 7M2.75 13.25 7 9',
  collapse: 'M13.25 6.25h-3.5v-3.5M2.75 9.75h3.5v3.5M9.75 6.25 13.5 2.5M6.25 9.75 2.5 13.5',
  eyedropper: 'M10 3.2l2.8 2.8M11.6 2.4a1.4 1.4 0 0 1 2 2L12 6 10 4l1.6-1.6ZM9.4 4.6l2 2-5.6 5.6-2.6.9.9-2.6 5.3-5.9Z',
  chat: 'M3 4a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 13 4v5.5a1.5 1.5 0 0 1-1.5 1.5H6.75L3.5 13.5V11H4.5A1.5 1.5 0 0 1 3 9.5V4Z',
  send: 'M13.5 2.5 7 9M13.5 2.5 9.5 13.5 7 9 2.5 6.5 13.5 2.5Z',
  sun: 'M8 10.75a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5ZM8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.6 3.6l1.05 1.05M11.35 11.35l1.05 1.05M12.4 3.6l-1.05 1.05M4.65 11.35 3.6 12.4',
  moon: 'M12.75 9.5A5 5 0 0 1 6.5 3.25 5.25 5.25 0 1 0 12.75 9.5Z',
  archive: 'M2.5 3.5h11v2.75h-11V3.5ZM3.5 6.25v6.25a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V6.25M6.5 9h3',
} as const

const BUILTIN_PATHS = { ...basePaths, ...outlinePaths, starFilled: basePaths.star } as const

/** Raw 16-unit geometry for hosts that require a path (e.g. CSS masks). */
export function iconPath(name: string): string | undefined {
  return Object.hasOwn(BUILTIN_PATHS, name) ? BUILTIN_PATHS[name as BuiltinIconName] : undefined
}

export type BuiltinIconName = keyof typeof BUILTIN_PATHS
export type IconName = BuiltinIconName | TavernIconName | (string & {})

const customIcons = new Map<string, string | ((size: number) => ReactNode)>()

export function registerIcons(
  icons: Record<string, string | ((size: number) => ReactNode)>,
): void {
  for (const [name, def] of Object.entries(icons)) {
    customIcons.set(name, def)
  }
}

export const iconNames = Object.keys(BUILTIN_PATHS) as BuiltinIconName[]

export type IconProps = {
  name: IconName
  size?: number
  label?: string
  className?: string
  strokeWidth?: number
}

export function Icon({
  name,
  size = 16,
  label,
  className,
  strokeWidth = 1.5,
}: IconProps) {
  const custom = customIcons.get(name)
  let content: ReactNode = null

  if (typeof custom === 'function') {
    content = custom(size)
  } else if (custom === undefined && Object.hasOwn(tavernGlyphs, name)) {
    const Glyph = tavernGlyphs[name as TavernIconName]
    content = (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <Glyph />
      </svg>
    )
  } else {
    const dots = custom === undefined && (name === 'more' || name === 'moreVertical' || name === 'drag')
    const pathD =
      typeof custom === 'string'
        ? custom
        : iconPath(name) ?? BUILTIN_PATHS.info
    content = (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d={pathD}
          fill={dots || (name === 'starFilled' && custom === undefined) ? 'currentColor' : undefined}
          stroke={dots ? 'none' : 'currentColor'}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  return (
    <span
      className={cls(s.icon, className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label}
    >
      {content}
    </span>
  )
}
