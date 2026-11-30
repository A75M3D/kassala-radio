import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { registerServiceWorker } from './lib/media'

registerServiceWorker()

const pagesRedirect = sessionStorage.getItem('kassala-pages-redirect')
if (pagesRedirect) {
  sessionStorage.removeItem('kassala-pages-redirect')
  window.history.replaceState(null, '', pagesRedirect)
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
