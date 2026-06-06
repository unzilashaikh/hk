import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { LOGO_BG_URL } from './config.js'

function setFavicon(rel, href) {
  const link =
    document.querySelector(`link[rel="${rel}"]`) ??
    Object.assign(document.createElement('link'), { rel })
  link.type = 'image/png'
  link.href = href
  if (!link.parentNode) document.head.appendChild(link)
}

setFavicon('icon', LOGO_BG_URL)
setFavicon('apple-touch-icon', LOGO_BG_URL)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
