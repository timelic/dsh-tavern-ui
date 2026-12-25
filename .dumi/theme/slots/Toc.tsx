import React, { useState } from 'react'
import { history, useLocation, useRouteMeta } from 'dumi'
import { Menu } from '@dsh-tavern/ui'
import Toc from 'dumi/theme-default/slots/Toc'

export default function SectionMenu() {
  const { frontmatter, toc } = useRouteMeta()
  const { pathname, search, hash } = useLocation()
  const [open, setOpen] = useState(false)
  if (frontmatter.toc !== 'menu') return <Toc />
  const sections = toc.filter(({ depth }) => depth === 2 || depth === 3)
  if (!sections.length) return null
  const selectedId = sections.find(({ id }) => hash === '#' + encodeURIComponent(id))?.id
  return (
    <div className="section-jump">
      <Menu
        portal
        autoFocus
        align="end"
        open={open}
        selectedId={selectedId}
        items={[
          { type: 'label', id: 'toc-heading', text: '本页目录' },
          ...sections.map(({ id, title, depth }) => ({
            id,
            label: depth === 3 ? <span style={{ paddingInlineStart: 12 }}>{title}</span> : title,
          })),
        ]}
        onClose={() => setOpen(false)}
        onSelect={(id) => {
          setOpen(false)
          if (id === selectedId) document.getElementById(id)?.scrollIntoView()
          else history.push(pathname + search + '#' + encodeURIComponent(id))
        }}
        anchor={
          <button
            type="button"
            aria-label="跳转到本页小节"
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={(e) => {
              e.stopPropagation()
              setOpen(!open)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setOpen(true)
              }
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              aria-hidden="true"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M2 4h1m3 0h8M2 8h1m3 0h8M2 12h1m3 0h8" />
            </svg>
          </button>
        }
      />
    </div>
  )
}
