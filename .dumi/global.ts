import '@seekbuddy/dsh-ui/tokens.css'
import '@dsh-tavern/ui/style.css'

// Follow the documentation theme without restyling its navigation or typography.
if (typeof document !== 'undefined') {
  const root = document.documentElement
  const sync = () =>
    root.toggleAttribute('data-ds-dark-theme', root.getAttribute('data-prefers-color') === 'dark')
  sync()
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-prefers-color'] })
}
