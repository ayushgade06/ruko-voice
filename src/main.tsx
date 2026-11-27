import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Self-hosted Mukta (OFL): one family for Latin + Devanagari, so Hindi, Marathi and English share metrics.
import '@fontsource/mukta/400.css'
import '@fontsource/mukta/700.css'
import '@fontsource/mukta/800.css'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
