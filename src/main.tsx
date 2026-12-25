import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { Legal } from './pages/Legal'
import '@fontsource/shippori-mincho/500.css'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>{location.pathname === '/legal' ? <Legal /> : <App />}</StrictMode>,
)
