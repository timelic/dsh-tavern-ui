import React, { useContext, useEffect } from 'react'
import type { IPreviewerProps } from 'dumi'
import Previewer from 'dumi/theme-default/builtins/Previewer'
import { RegisterPreview } from '../../preview'

export default function SideBySide(props: IPreviewerProps) {
  const register = useContext(RegisterPreview)
  const {
    asset: { id },
    demoUrl,
    title,
  } = props
  useEffect(() => {
    const demo = document.getElementById(id)
    const heading = demo?.previousElementSibling?.querySelectorAll('h2,h3')
    const label = title || heading?.[heading.length - 1]?.textContent?.trim() || '基础用法'
    return register({ url: demoUrl, label })
  }, [register, id, demoUrl, title])
  return <Previewer {...props} />
}
