import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './app/AppContext'
import { Layout } from './components/Layout'

const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })))
const ProgramsPage = lazy(() => import('./pages/ProgramsPage').then((module) => ({ default: module.ProgramsPage })))
const NewsPage = lazy(() => import('./pages/NewsPage').then((module) => ({ default: module.NewsPage })))
const MorePage = lazy(() => import('./pages/MorePage').then((module) => ({ default: module.MorePage })))
const AboutPage = lazy(() => import('./pages/InfoPages').then((module) => ({ default: module.AboutPage })))
const ContactPage = lazy(() => import('./pages/InfoPages').then((module) => ({ default: module.ContactPage })))
const AdminPage = lazy(() => import('./pages/AdminPage').then((module) => ({ default: module.AdminPage })))

export default function App() {
  const basename = window.location.hostname.endsWith('github.io') && window.location.pathname.startsWith('/kassala-radio') ? '/kassala-radio' : ''
  return <BrowserRouter basename={basename}>
    <AppProvider>
      <Suspense fallback={<div className="app-loading" role="status"><span /><b>جارٍ تجهيز إذاعة كسلا…</b></div>}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/programs" element={<ProgramsPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/more" element={<MorePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </AppProvider>
  </BrowserRouter>
}
