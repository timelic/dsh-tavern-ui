import React from 'react'
import { useDemo, useOutlet } from 'dumi'
import type { Example } from '../../preview'

function PhoneDemo({ url }: { url: string }) {
  const { pathname, searchParams } = new URL(url, window.location.href)
  const id = decodeURIComponent(pathname.split('/').filter(Boolean).pop()!)
  const demo = useDemo(id, undefined, undefined, searchParams.get('routeId') ?? undefined)
  const Component = demo?.component
  return Component ? <Component /> : null
}

// Share one viewport so fixed overlays cover the entire handset, even after scrolling.
export default function DemoLayout() {
  const outlet = useOutlet()
  const data = typeof window !== 'undefined' && window.frameElement?.getAttribute('data-examples')
  if (!data) return <div className="tavern-demo">{outlet}</div>
  const examples: Example[] = JSON.parse(data)
  return (
    <>
      {examples.map(({ url, label }, index) => (
        <section className="phone-demo-section" key={url}>
          <div className="phone-demo-label">{label}</div>
          <div className="tavern-demo">{index === 0 ? outlet : <PhoneDemo url={url} />}</div>
        </section>
      ))}
    </>
  )
}
