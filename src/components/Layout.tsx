import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { CalendarDays, Home, MoreHorizontal, Newspaper } from 'lucide-react'
import { Brand } from './Brand'
import { CloudCasterPlayer } from './CloudCasterPlayer'
import { PwaInstallButton } from './PwaInstallButton'
import { useApp } from '../app/AppContext'

const navItems = [
  { to: '/', label: 'الرئيسية', shortLabel: 'الرئيسية', icon: Home },
  { to: '/programs', label: 'البرامج', shortLabel: 'البرامج', icon: CalendarDays },
  { to: '/news', label: 'الأخبار', shortLabel: 'الأخبار', icon: Newspaper },
  { to: '/more', label: 'المزيد', shortLabel: 'المزيد', icon: MoreHorizontal },
]

function AppNavigation({ mobile = false }: { mobile?: boolean }) {
  return <nav className={mobile ? 'app-bottom-nav' : 'app-sidebar-nav'} aria-label="التنقل الرئيسي">
    {navItems.map(({ to, label, shortLabel, icon: Icon }) => <NavLink
      key={to}
      to={to}
      end={to === '/'}
      aria-label={label}
      className={({ isActive }) => `${mobile ? 'app-tab' : 'app-sidebar-link'} ${isActive ? 'is-active' : ''}`}
    >
      <Icon size={mobile ? 20 : 19} strokeWidth={2} aria-hidden="true" />
      <span>{mobile ? shortLabel : label}</span>
    </NavLink>)}
  </nav>
}

export function Layout() {
  const location = useLocation()
  const { isPlaying } = useApp()
  return <div className="app-shell app-shell--product">
    <header className="app-header">
      <div className="app-header__inner">
        <Brand />
        <div className="app-header__status"><i className={isPlaying ? 'is-playing' : ''} /><span>{isPlaying ? 'أنت تستمع الآن' : 'صوت كسلا بين يديك'}</span></div>
        <PwaInstallButton compact />
      </div>
    </header>

    <div className="app-workspace">
      <aside className="app-sidebar" aria-label="قائمة التطبيق">
        <div className="app-sidebar__label">استكشف الإذاعة</div>
        <AppNavigation />
        <div className="app-sidebar__note"><span className="app-sidebar__note-dot" /><span>صوت المدينة<br /><b>في كل وقت</b></span></div>
      </aside>

      <main className={`app-main ${location.pathname === '/' ? 'app-main--home' : ''}`} key={location.pathname}>
        <Outlet />
      </main>
    </div>

    <CloudCasterPlayer />
    <AppNavigation mobile />
  </div>
}
