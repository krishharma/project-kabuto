import '@fontsource-variable/fraunces/wght.css'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/source-sans-3/wght.css'
import '@fontsource-variable/source-sans-3/wght-italic.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import '@fontsource/shippori-mincho/400.css'
import '@fontsource/shippori-mincho/600.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { scrollState, usePresentationStore } from './store/presentationStore'
import './styles/globals.css'
import { anim } from './three/anim'

if (import.meta.env.DEV) {
  Object.assign(window, { __kabuto: { anim, scrollState, store: usePresentationStore } })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
