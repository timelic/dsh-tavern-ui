import '@dsh-tavern/ui/tokens/standalone.css'
import '@dsh-tavern/ui/style.css'
import { createRoot } from 'react-dom/client'
import { ConsumerApp } from './App.js'

const rootEl = document.getElementById('root')
if (!rootEl) {
  throw new Error('Missing #root mount container')
}

createRoot(rootEl).render(<ConsumerApp />)
