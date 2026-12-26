import '@dsh-tavern/ui/tokens/standalone.css'
import '@dsh-tavern/ui/style.css'

// Dumi puts the preference on html. DSH scopes its theme tokens to body.
// Embedded demos also need to follow changes while their iframe stays mounted.
if (typeof document !== 'undefined') {
  const root = document.documentElement
  if (window.frameElement?.closest('.phone-shell')) root.setAttribute('data-handset', '')
  if (window.frameElement?.hasAttribute('data-examples')) root.setAttribute('data-handset-stacked', '')

  // Only load chunked HarmonyOS Sans SC on Windows to replace Microsoft YaHei;
  // macOS, iOS, and Android keep their crisp native system CJK fonts with zero extra requests.
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  const isWindows = nav.userAgentData?.platform === 'Windows' || /Windows/i.test(nav.userAgent)
  if (isWindows) {
    root.setAttribute('data-platform', 'windows')
    const base = 'https://cdn.jsdelivr.net/npm/harmonyos-sans-sc-webfont-splitted@1.1.0/dist'
    for (const weight of ['Regular', 'Medium', 'Bold'] as const) {
      const id = `dsh-win-harmony-${weight.toLowerCase()}`
      if (!document.getElementById(id)) {
        const link = document.createElement('link')
        link.id = id
        link.rel = 'stylesheet'
        link.href = `${base}/${weight}.css`
        document.head.appendChild(link)
      }
    }
  }
  const parentRoot = window.frameElement?.ownerDocument.documentElement
  const source = parentRoot ?? root
  const sync = () => {
    const dark = source.getAttribute('data-prefers-color') === 'dark'
    document.body.toggleAttribute('data-ds-dark-theme', dark)
    if (parentRoot) root.style.colorScheme = dark ? 'dark' : 'light'
  }
  sync()
  const observer = new MutationObserver(sync)
  observer.observe(source, { attributes: true, attributeFilter: ['data-prefers-color'] })
  if (parentRoot) window.addEventListener('pagehide', () => observer.disconnect(), { once: true })
}
