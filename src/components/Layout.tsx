import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { CalendarDays, ContactRound, Home, Info, LayoutDashboard, Menu, Newspaper, Radio, X } from 'lucide-react'
import { useState } from 'react'
import { Brand, StationStamp } from './Brand'
import { MainPlayer } from './Player'

const navItems = [
  { to: '/', label: 'الرئيسية', icon: Home },
  { to: '/programs', label: 'البرامج', icon: CalendarDays },
  { to: '/news', label: 'الأخبار', icon: Newspaper },
  { to: '/about', label: 'عن الإذاعة', icon: Info },
  { to: '/contact', label: 'تواصل معنا', icon: ContactRound },
]

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  return <div className="app-shell">
    <header className="site-header">
      <div className="container site-header__inner"><Brand /><div className={`desktop-nav ${menuOpen ? 'desktop-nav--open' : ''}`}>{navItems.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'nav-link nav-link--active' : 'nav-link'} onClick={() => setMenuOpen(false)}><Icon size={16} />{label}</NavLink>)}</div><div className="header-actions"><NavLink className="admin-link" to="/admin"><LayoutDashboard size={16} /> الإدارة</NavLink><button className="menu-button icon-button" onClick={() => setMenuOpen((value) => !value)} aria-label="فتح القائمة">{menuOpen ? <X size={22} /> : <Menu size={22} />}</button></div></div>
      {menuOpen && <div className="mobile-menu">{navItems.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'mobile-nav-link mobile-nav-link--active' : 'mobile-nav-link'} onClick={() => setMenuOpen(false)}><Icon size={18} />{label}</NavLink>)}</div>}
    </header>
    <div className="broadcast-strip"><div className="container broadcast-strip__inner"><StationStamp /><span>استمع إلى صوت كسلا مباشرة من أي مكان في العالم</span><NavLink to="/programs">جدول اليوم <span>←</span></NavLink></div></div>
    <main className={`main-content ${location.pathname === '/' ? 'main-content--home' : ''}`}><Outlet /></main>
    <footer className="site-footer"><div className="container footer-grid"><div><Brand compact /><p>صوت كسلا، بذاكرة المدينة وقلبها المفتوح للعالم.</p></div><div><h4>اكتشف</h4><NavLink to="/programs">البرامج</NavLink><NavLink to="/news">آخر الأخبار</NavLink></div><div><h4>تواصل</h4><p>+249 91 000 0000</p><p>hello@kassala.radio</p></div></div><div className="container footer-bottom"><span>© 2026 إذاعة وتلفزيون كسلا</span><span>صُنع للاستماع أولًا</span></div></footer>
    <MainPlayer />
  </div>
}
