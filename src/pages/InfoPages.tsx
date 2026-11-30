import { ExternalLink, Mail, MapPin, Phone, Radio, Send, Target, Video } from 'lucide-react'
import { WhatsAppIcon } from '../components/WhatsAppIcon'
import { useApp } from '../app/AppContext'
import { getSafeExternalHref, getTelephoneHref, getWhatsAppHref } from '../lib/contactLinks'

export function AboutPage() {
  const { data } = useApp()
  return <div className="container page-container">
    <section className="page-intro page-intro--wide">
      <div><span className="eyebrow">من نحن</span><h1>صوت كسلا، <em>بروحها.</em></h1><p>{data.settings.description}</p></div>
      <div className="about-seal"><Radio size={22} /><span>EST.<br /><b>1994</b></span></div>
    </section>
    <div className="about-story">
      <div className="about-story__quote">«نؤمن أن الإذاعة ليست صوتًا يأتي من بعيد، بل مساحة يلتقي فيها الناس.»</div>
      <div className="about-story__copy">
        <p>من استوديوهات كسلا، نفتح نافذة يومية على المدينة والشرق والسودان. نتابع ما يهم الناس، نحتفي بالثقافة، ونترك للمستمع مساحة ليحكي ويشارك.</p>
        <div className="values-grid">
          <div><span>01</span><Target size={18} /><h3>رسالتنا</h3><p>إعلام قريب، مهني، يضع الإنسان في قلب القصة.</p></div>
          <div><span>02</span><Radio size={18} /><h3>رؤيتنا</h3><p>أن يبقى صوت كسلا حاضرًا في كل بيت وكل مكان.</p></div>
        </div>
      </div>
    </div>
    <div className="about-banner"><div><span className="eyebrow">من الاستوديو إلى هاتفك</span><h2>استمع بالطريقة التي تناسبك.</h2></div><span className="about-banner__waves">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ height: `${18 + (i * 13) % 48}px` }} />)}</span></div>
  </div>
}

export function ContactPage() {
  const { data } = useApp()
  const settings = data.settings
  const whatsappHref = getWhatsAppHref(settings.whatsapp)
  const phoneHref = getTelephoneHref(settings.phone)
  const facebookHref = getSafeExternalHref(settings.facebook)
  const youtubeHref = getSafeExternalHref(settings.youtube)
  const email = settings.email.trim()
  const location = settings.location.trim()
  const mapsHref = location ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}` : null

  return <div className="container page-container contact-page">
    <section className="page-intro">
      <div><span className="eyebrow">نحن نسمعك</span><h1>تواصل <em>مع الإذاعة</em></h1><p>رسالتك، اقتراحك، أو صوتك في برنامجنا القادم يبدأ من هنا.</p></div>
      <Send size={40} className="page-intro__icon" />
    </section>

    <section className="contact-public-heading" aria-label="قنوات التواصل الرسمية">
      <div><span className="eyebrow">قنواتنا الرسمية</span><h2>اختر الطريقة <em>الأنسب لك</em></h2></div>
      <p>تظهر هنا بيانات التواصل المعتمدة ويمكن تحديثها من استوديو الإدارة.</p>
    </section>

    <div className="contact-grid contact-grid--public">
      {settings.whatsapp.trim() && <article className="contact-card contact-card--whatsapp">
        <WhatsAppIcon size={25} />
        <span>واتساب</span>
        <strong dir="ltr">{settings.whatsapp}</strong>
        {whatsappHref ? <a href={whatsappHref} target="_blank" rel="noopener noreferrer">راسلنا مباشرة <span aria-hidden="true">←</span></a> : <small className="contact-muted">أدخل رقماً دولياً صالحاً من لوحة الإدارة</small>}
      </article>}

      {settings.phone.trim() && <article className="contact-card">
        <Phone size={24} />
        <span>الهاتف</span>
        <strong dir="ltr">{settings.phone}</strong>
        {phoneHref && <a href={phoneHref}>اتصل بنا <span aria-hidden="true">←</span></a>}
      </article>}

      {email && <article className="contact-card">
        <Mail size={24} />
        <span>البريد الإلكتروني</span>
        <strong dir="ltr">{email}</strong>
        <a href={`mailto:${email}`}>أرسل بريدًا <span aria-hidden="true">←</span></a>
      </article>}

      {location && <article className="contact-card">
        <MapPin size={24} />
        <span>الموقع</span>
        <strong>{location}</strong>
        {mapsHref && <a className="contact-location-link" href={mapsHref} target="_blank" rel="noopener noreferrer">افتح الموقع على الخريطة <ExternalLink size={13} /></a>}
      </article>}
    </div>

    {(facebookHref || youtubeHref) && <div className="social-row" aria-label="روابط التواصل الاجتماعي">
      <span>تابع صوت كسلا</span>
      {facebookHref && <a href={facebookHref} target="_blank" rel="noopener noreferrer"><b className="social-brand-mark social-brand-mark--facebook" aria-hidden="true">f</b> Facebook <ExternalLink size={13} /></a>}
      {youtubeHref && <a href={youtubeHref} target="_blank" rel="noopener noreferrer"><Video size={16} /> YouTube <ExternalLink size={13} /></a>}
    </div>}
  </div>
}
