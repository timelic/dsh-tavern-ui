import React, { useState } from 'react'
import { Icon, iconNames, SearchInput } from '@dsh-tavern/ui'

export default function Icons() {
  const [query, setQuery] = useState('')
  const [copied, setCopied] = useState('')
  const names = iconNames.filter((name) => name.toLowerCase().includes(query.toLowerCase()))
  return (
    <div className="tavern-icons">
      <div className="tools"><SearchInput label="搜索图标" placeholder="按名称搜索" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
      <p className="notice" role="status">{copied ? `已复制 ${copied}` : '点击图标复制 JSX'}</p>
      <div className="icons">
        {names.map((name) => (
          <button key={name} type="button" onClick={async () => {
            try { await navigator.clipboard.writeText(`<Icon name="${name}" />`); setCopied(name) } catch { setCopied('失败，请手动复制名称') }
          }}><Icon name={name} size={24} /><span>{name}</span></button>
        ))}
      </div>
    </div>
  )
}
