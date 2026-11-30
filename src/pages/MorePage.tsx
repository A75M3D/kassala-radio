import { ChevronLeft, ContactRound, ExternalLink, Info, LayoutDashboard, Radio, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PwaInstallButton } from '../components/PwaInstallButton'
import { WhatsAppIcon } from '../components/WhatsAppIcon'
import { useApp } from '../app/AppContext'
import { getWhatsAppHref } from '../lib/contactLinks'

const destinations = [
  { to: '/about', title: 'عن الإذاعة', description: 'قصتنا ورسالتنا من شرق السودان إلى العالم.', icon: Info },
  { to: '/contact', title: 'تواصل معنا', description: 'كل أرقامنا وروابط التواصل الرسمية.', icon: ContactRound },
  { to: '/admin', title: 'استوديو الإدارة', description: 'إدارة البث والبرامج والأخبار.', icon: LayoutDashboard },
]

export function MorePage() {
  const { data } = useApp()
  const whatsappHref = getWhatsAppHref(data.settings.whatsapp)
  return <div className="app-page more-page">
    <section className="page-intro app-page-intro">
      <div><span className="eyebrow">مساحة كسلا</span><h1>المزيد <em>عن إذاعتنا</em></h1><p>كل ما تحتاجه لتبقى على اتصال بصوت كسلا.</p></div>
      <span className="more-page__seal"><Radio size={20} /> KASSALA</span>
    </section>

    <section className="more-install-card">
      <div className="more-install-card__copy">
        <span className="more-install-card__icon"><ShieldCheck size={21} /></span>
        <div><span className="eyebrow">استمع بلمسة واحدة</span><h2>أضف كسلا إلى شاشتك</h2><p>ثبّت نسخة الويب كتطبيق مستقل على هاتفك أو حاسوبك.</p></div>
      </div>
      <PwaInstallButton />
    </section>

    <section className="more-contact-spotlight" aria-label="تواصل مباشرة مع إذاعة كسلا">
      <div className="more-contact-spotlight__identity">
        <WhatsAppIcon size={24} />
        <div><span className="eyebrow">نحن نسمعك</span><h2>تواصل مع إذاعة كسلا</h2><p>{data.settings.whatsapp || 'قنوات التواصل الرسمية متاحة هنا'}</p></div>
      </div>
      <div className="more-contact-spotlight__actions">
        {whatsappHref && <a className="more-contact-spotlight__whatsapp" href={whatsappHref} target="_blank" rel="noopener noreferrer">ابدأ محادثة واتساب <ExternalLink size={15} /></a>}
        <Link to="/contact">كل بيانات التواصل <ChevronLeft size={16} /></Link>
      </div>
    </section>

    <section className="more-destinations" aria-label="روابط التطبيق">
      {destinations.map(({ to, title, description, icon: Icon }) => <Link className="more-tile" to={to} key={to}>
        <span className="more-tile__icon"><Icon size={20} /></span>
        <span className="more-tile__copy"><strong>{title}</strong><small>{description}</small></span>
        <ChevronLeft size={18} aria-hidden="true" />
      </Link>)}
    </section>

    <section className="more-contact-note">
      <span className="eyebrow">صوت كسلا يصل إليك</span>
      <strong>{data.settings.tagline}</strong>
      <span>© {new Date().getFullYear()} {data.settings.stationName || 'إذاعة وتلفزيون كسلا'}</span>
    </section>
  </div>
}
