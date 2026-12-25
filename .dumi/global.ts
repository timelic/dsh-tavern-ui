import '@dsh-tavern/ui/tokens.css'
import '@dsh-tavern/ui/style.css'

// Dumi puts the preference on html. DSH scopes its theme tokens to body.
// Embedded demos also need to follow changes while their iframe stays mounted.
if (typeof document !== 'undefined') {
  const root = document.documentElement
  if (window.frameElement?.closest('.phone-shell')) root.setAttribute('data-handset', '')
  if (window.frameElement?.closest('.phone-scroll')) root.setAttribute('data-handset-stacked', '')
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
