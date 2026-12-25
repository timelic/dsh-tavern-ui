import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react'
import { TavernUIProvider as LocaleProvider, type TavernUILocale } from './locale'
import { PortalContainerProvider } from './overlay/Portal'
import { ConfirmDialog, PromptDialog } from './components/ConfirmDialog'
import { ToastViewport, type ToastEntry, type ToastProps } from './components/Toast'

export type ConfirmOptions = {
  title?: string
  description?: ReactNode
  tone?: 'default' | 'danger'
  confirmLabel?: string
  cancelLabel?: string
  dontAskAgainLabel?: string
  signal?: AbortSignal
}

export type ConfirmResult = {
  confirmed: boolean
  dontAskAgain: boolean
}

export type PromptOptions = {
  title: string
  description?: ReactNode
  label?: string
  initialValue?: string
  placeholder?: string
  maxLength?: number
  allowEmpty?: boolean
  confirmLabel?: string
  cancelLabel?: string
  validate?: (value: string) => string | undefined
}

export type ToastOptions = Omit<ToastProps, 'onClose'> & {
  id?: string
  durationMs?: number
}

export type TavernUIController = {
  confirm: (message: ReactNode, options?: ConfirmOptions) => Promise<ConfirmResult>
  prompt: (options: PromptOptions) => Promise<string | null>
  toast: (options: ToastOptions | string) => string
  dismissToast: (id: string) => void
}

const TavernUIControllerContext = createContext<TavernUIController | null>(null)

type PendingConfirm = {
  message: ReactNode
  options: ConfirmOptions
  resolve: (result: ConfirmResult) => void
}

type PendingPrompt = {
  options: PromptOptions
  resolve: (value: string | null) => void
}

export type TavernUIProviderProps = {
  locale?: Partial<TavernUILocale>
  portalContainer?: HTMLElement | null
  defaultToastDurationMs?: number
  /** Optional ref populated with imperative confirm/prompt/toast methods for non-React bridges. */
  controllerRef?: MutableRefObject<TavernUIController | null>
  /** Set false when nesting providers to avoid duplicate ToastViewport / ConfirmDialog hosts. */
  renderOverlayHost?: boolean
  children: ReactNode
}

let toastSeq = 1

export function TavernUIProvider({
  locale,
  portalContainer = null,
  defaultToastDurationMs = 4000,
  controllerRef,
  renderOverlayHost = true,
  children,
}: TavernUIProviderProps) {
  const parentController = useContext(TavernUIControllerContext)
  const [confirmState, setConfirmState] = useState<PendingConfirm | null>(null)
  const [promptState, setPromptState] = useState<PendingPrompt | null>(null)
  const [toasts, setToasts] = useState<ToastEntry[]>([])
  const timersRef = useRef<Map<string, number>>(new Map())

  useEffect(() => {
    return () => {
      for (const timer of timersRef.current.values()) {
        window.clearTimeout(timer)
      }
      timersRef.current.clear()
    }
  }, [])

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id)
    if (timer !== undefined) {
      window.clearTimeout(timer)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback(
    (input: ToastOptions | string): string => {
      const opts: ToastOptions = typeof input === 'string' ? { title: input } : input
      const id = opts.id ?? `dt-toast-${toastSeq++}`
      const duration = opts.durationMs ?? defaultToastDurationMs
      const entry: ToastEntry = {
        id,
        tone: opts.tone ?? 'info',
        title: opts.title,
        description: opts.description,
        action: opts.action,
        children: opts.children,
      }
      setToasts((prev) => [...prev.filter((item) => item.id !== id).slice(-4), entry])
      const prevTimer = timersRef.current.get(id)
      if (prevTimer !== undefined) window.clearTimeout(prevTimer)
      if (duration > 0 && typeof window !== 'undefined') {
        const timer = window.setTimeout(() => {
          timersRef.current.delete(id)
          setToasts((prev) => prev.filter((item) => item.id !== id))
        }, duration)
        timersRef.current.set(id, timer)
      }
      return id
    },
    [defaultToastDurationMs],
  )

  const confirm = useCallback(
    (message: ReactNode, options: ConfirmOptions = {}): Promise<ConfirmResult> => {
      if (options.signal?.aborted) {
        return Promise.resolve({ confirmed: false, dontAskAgain: false })
      }
      return new Promise((resolve) => {
        let settled = false
        const finish = (result: ConfirmResult) => {
          if (settled) return
          settled = true
          options.signal?.removeEventListener('abort', onAbort)
          setConfirmState((curr) => (curr?.resolve === finish ? null : curr))
          resolve(result)
        }
        const onAbort = () => finish({ confirmed: false, dontAskAgain: false })
        options.signal?.addEventListener('abort', onAbort, { once: true })
        setConfirmState((prev) => {
          prev?.resolve({ confirmed: false, dontAskAgain: false })
          return { message, options, resolve: finish }
        })
      })
    },
    [],
  )

  const prompt = useCallback((options: PromptOptions): Promise<string | null> => {
    return new Promise((resolve) => {
      let settled = false
      const finish = (value: string | null) => {
        if (settled) return
        settled = true
        setPromptState((curr) => (curr?.resolve === finish ? null : curr))
        resolve(value)
      }
      setPromptState((prev) => {
        prev?.resolve(null)
        return { options, resolve: finish }
      })
    })
  }, [])

  const controller = useMemo<TavernUIController>(
    () => (renderOverlayHost || !parentController ? { confirm, prompt, toast, dismissToast } : parentController),
    [renderOverlayHost, parentController, confirm, prompt, toast, dismissToast],
  )

  useEffect(() => {
    if (!controllerRef) return
    controllerRef.current = controller
    return () => {
      if (controllerRef.current === controller) controllerRef.current = null
    }
  }, [controllerRef, controller])

  return (
    <LocaleProvider locale={locale}>
      <PortalContainerProvider container={portalContainer}>
        <TavernUIControllerContext.Provider value={controller}>
          {children}
          {renderOverlayHost && (
            <>
              {confirmState && (
                <ConfirmDialog
                  open
                  title={confirmState.options.title ?? '确认操作'}
                  description={confirmState.options.description ?? confirmState.message}
                  tone={confirmState.options.tone}
                  confirmLabel={confirmState.options.confirmLabel}
                  cancelLabel={confirmState.options.cancelLabel}
                  dontAskAgainLabel={confirmState.options.dontAskAgainLabel}
                  onConfirm={({ dontAskAgain }) => {
                    confirmState.resolve({ confirmed: true, dontAskAgain })
                  }}
                  onClose={() => {
                    confirmState.resolve({ confirmed: false, dontAskAgain: false })
                  }}
                />
              )}
              {promptState && (
                <PromptDialog
                  open
                  title={promptState.options.title}
                  description={promptState.options.description}
                  label={promptState.options.label}
                  initialValue={promptState.options.initialValue}
                  placeholder={promptState.options.placeholder}
                  maxLength={promptState.options.maxLength}
                  allowEmpty={promptState.options.allowEmpty}
                  confirmLabel={promptState.options.confirmLabel}
                  cancelLabel={promptState.options.cancelLabel}
                  validate={promptState.options.validate}
                  onSubmit={(value) => {
                    promptState.resolve(value)
                  }}
                  onClose={() => {
                    promptState.resolve(null)
                  }}
                />
              )}
              <ToastViewport items={toasts} onDismiss={dismissToast} />
            </>
          )}
        </TavernUIControllerContext.Provider>
      </PortalContainerProvider>
    </LocaleProvider>
  )
}

export function useTavernUI(): TavernUIController {
  const ctx = useContext(TavernUIControllerContext)
  if (!ctx) {
    throw new Error('useTavernUI() must be called inside <TavernUIProvider>')
  }
  return ctx
}

export function useConfirm() {
  const ctx = useContext(TavernUIControllerContext)
  return useCallback(
    (message: ReactNode, options?: ConfirmOptions): Promise<ConfirmResult> => {
      if (!ctx) return Promise.resolve({ confirmed: false, dontAskAgain: false })
      return ctx.confirm(message, options)
    },
    [ctx],
  )
}

export function usePrompt() {
  const ctx = useContext(TavernUIControllerContext)
  return useCallback(
    (options: PromptOptions): Promise<string | null> => {
      if (!ctx) return Promise.resolve(null)
      return ctx.prompt(options)
    },
    [ctx],
  )
}

export function useToast() {
  const ctx = useContext(TavernUIControllerContext)
  return useMemo(
    () => ({
      show: (options: ToastOptions | string) => ctx?.toast(options) ?? '',
      dismiss: (id: string) => ctx?.dismissToast(id),
    }),
    [ctx],
  )
}
