import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './app/AppContext'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { ProgramsPage } from './pages/ProgramsPage'
import { NewsPage } from './pages/NewsPage'
import { AboutPage, ContactPage } from './pages/InfoPages'
import { AdminPage } from './pages/AdminPage'

export default function App() {
  const basename = window.location.hostname.endsWith('github.io') && window.location.pathname.startsWith('/kassala-radio') ? '/kassala-radio' : ''
  return <BrowserRouter basename={basename}><AppProvider><Routes><Route element={<Layout />}><Route path="/" element={<HomePage />} /><Route path="/programs" element={<ProgramsPage />} /><Route path="/news" element={<NewsPage />} /><Route path="/about" element={<AboutPage />} /><Route path="/contact" element={<ContactPage />} /><Route path="/admin" element={<AdminPage />} /><Route path="*" element={<Navigate to="/" replace />} /></Route></Routes></AppProvider></BrowserRouter>
}
