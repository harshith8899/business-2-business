import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import '@fontsource/manrope/500.css'
import '@fontsource/manrope/600.css'
import '@fontsource/manrope/700.css'
import '@fontsource/manrope/800.css'
import './index.css'
import { registerSW } from 'virtual:pwa-register'
// Imported for its side effect: captures beforeinstallprompt before React mounts.
import './lib/pwaInstall'

registerSW({
  immediate: true
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
