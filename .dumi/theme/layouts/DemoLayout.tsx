import React from 'react'
import { useOutlet } from 'dumi'

// Keep the same CSS pixel and font scale in both previews. The mobile
// theme's default viewport scaling would also affect desktop iframes.
export default function DemoLayout() {
  return <div className="tavern-demo">{useOutlet()}</div>
}
