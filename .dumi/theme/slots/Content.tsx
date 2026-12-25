import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useRouteMeta } from 'dumi'
import Content from 'dumi/theme-default/slots/Content'
import Device from 'dumi-theme-mobile/dist/slots/Device'
import { RegisterPreview, type Example } from '../../preview'
import { MockFrame } from 'react-mockframe'
import 'react-mockframe/styles/mockframe-iphones.css'
import './phone.css'

// Scale the complete device, preserving the 402px layout viewport inside it.
function Handset({ children }: { children: React.ReactNode }) {
  const holder = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const node = holder.current!
    const fit = () => node.style.setProperty('--fit', String(node.clientWidth / 431.34))
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return (
    <div className="phone-shell" ref={holder}>
      <MockFrame device="iPhone 17" color="mist-blue">
        {children}
      </MockFrame>
    </div>
  )
}

function StackedDemoFrame({ url, title }: { url: string; title: string }) {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [height, setHeight] = useState(140)

  useEffect(() => {
    const iframe = frameRef.current
    if (!iframe) return
    let resizeObs: ResizeObserver | undefined
    let mutObs: MutationObserver | undefined

    const attach = () => {
      resizeObs?.disconnect()
      mutObs?.disconnect()
      const doc = iframe.contentDocument
      if (!doc) return
      const measure = () => {
        const root = doc.getElementById('root')
        const hasOverlay = !!doc.querySelector('[role="dialog"], dialog[open], [role="menu"], [popover]:popover-open')
        const h = Math.ceil(root?.scrollHeight ?? doc.body?.scrollHeight ?? 140)
        setHeight(Math.max(88, hasOverlay ? Math.max(h, 360) : h))
      }
      measure()
      resizeObs = new ResizeObserver(measure)
      if (doc.body) resizeObs.observe(doc.body)
      const root = doc.getElementById('root')
      if (root) resizeObs.observe(root)
      mutObs = new MutationObserver(measure)
      if (doc.body) mutObs.observe(doc.body, { childList: true, subtree: true, attributes: true })
    }

    iframe.addEventListener('load', attach)
    if (iframe.contentDocument?.readyState === 'complete') attach()
    return () => {
      iframe.removeEventListener('load', attach)
      resizeObs?.disconnect()
      mutObs?.disconnect()
    }
  }, [url])

  return (
    <iframe
      ref={frameRef}
      className="phone-stacked-frame"
      title={title}
      src={url}
      style={{ height }}
    />
  )
}

function Page({
  children,
  override,
  toggle,
}: {
  children: React.ReactNode
  override?: boolean
  toggle: (value: boolean | undefined) => void
}) {
  const { frontmatter } = useRouteMeta()
  const [examples, setExamples] = useState<Example[]>([])
  const [revision, reload] = useState(0)
  const [wide, setWide] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1100px)').matches,
  )

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1100px)')
    const sync = () => {
      setWide(media.matches)
      toggle(undefined)
    }
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [toggle])
  const register = useCallback((entry: Example) => {
    setExamples((list) => [...list, entry])
    return () => setExamples((list) => list.filter((item) => item !== entry))
  }, [])
  const current = examples[0]
  const stacked = examples.length > 1
  const visible = override ?? wide
  const phone = visible && (
    <aside className="phone-rail" aria-label="手机预览">
      <div className="phone-tools">
        <strong>iPhone 17</strong>
        <span>402 × 874</span>
        <button title="重新加载手机示例" aria-label="重新加载手机示例" onClick={() => reload((n) => n + 1)}>
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 10a8 8 0 1 0-1 6M20 4v6h-6" />
          </svg>
        </button>
        <button title="收起手机预览" aria-label="收起手机预览" onClick={() => toggle(false)}>
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M6 18L18 6" />
          </svg>
        </button>
      </div>
      <Handset>
        <div className="phone-status" aria-hidden>
          <b>9:41</b>

          <svg width="78" height="16" viewBox="0 0 78 16" fill="currentColor">
            <rect x="0" y="9" width="3.5" height="5" rx="1" />
            <rect x="5" y="6.5" width="3.5" height="7.5" rx="1" />
            <rect x="10" y="4" width="3.5" height="10" rx="1" />
            <rect x="15" y="1.5" width="3.5" height="12.5" rx="1" />
            <path d="M24 5Q33-3.5 42 5L40 7Q33 .6 26 7ZM27.3 8.3Q33 3 38.7 8.3L36.6 10.4Q33 7.2 29.4 10.4ZM30.6 11.7Q33 9.5 35.4 11.7L33 14.3Z" />
            <rect
              x="48.5"
              y="1.5"
              width="25"
              height="13"
              rx="4"
              fill="none"
              stroke="currentColor"
              opacity=".4"
            />
            <rect x="50" y="3" width="22" height="10" rx="2.6" />
            <path d="M75 5.6a2.6 2.6 0 0 1 0 4.8z" opacity=".5" />
          </svg>
        </div>
        <div className="phone-title">{frontmatter.title}</div>
        {stacked ? (
          <div key={revision} className="phone-scroll">
            {examples.map((item) => (
              <section key={item.url} className="phone-demo-section">
                <div className="phone-demo-label">{item.label}</div>
                <StackedDemoFrame url={item.url} title={item.label} />
              </section>
            ))}
          </div>
        ) : current ? (
          <Device key={revision} url={current.url} />
        ) : (
          <div className="phone-placeholder" />
        )}
        <div className="phone-bottom" aria-hidden />
      </Handset>
    </aside>
  )
  return (
    <RegisterPreview.Provider value={register}>
      <Content>
        {!visible && (
          <button className="phone-show" onClick={() => toggle(true)}>
            手机预览
          </button>
        )}
        {!wide && phone}
        {children}
      </Content>
      {wide && phone}
    </RegisterPreview.Provider>
  )
}

export default function PreviewContent(props: { children: React.ReactNode }) {
  const { pathname } = useLocation()
  const [override, toggle] = useState<boolean>()
  if (!/^\/(components|examples)\//.test(pathname)) return <Content {...props} />
  return <Page key={pathname} override={override} toggle={toggle} {...props} />
}
