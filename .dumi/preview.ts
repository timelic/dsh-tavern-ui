import { createContext } from 'react'

export type Example = { url: string; label: string }
export const RegisterPreview = createContext<(example: Example) => () => void>(() => () => {})
