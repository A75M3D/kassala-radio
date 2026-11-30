import { ExternalLink, Radio, Send, Target } from 'lucide-react'
import { useApp } from '../app/AppContext'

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
  const contactUrl = `${import.meta.env.BASE_URL}contact.html`
  return <div className="container page-container contact-page">
    <section className="page-intro">
      <div><span className="eyebrow">نحن نسمعك</span><h1>تواصل <em>مع الإذاعة</em></h1><p>بيانات التواصل الرسمية موجودة في صفحة ثابتة مستقلة، حتى تبقى قابلة للتعديل من ملف واحد بدون الاعتماد على Firestore.</p></div>
      <Send size={40} className="page-intro__icon" />
    </section>
    <section className="contact-static-card">
      <div className="contact-static-card__icon"><Radio size={26} /></div>
      <div><span className="eyebrow">CONTACT.HTML</span><h2>بيانات التواصل الرسمية</h2><p>الهاتف، البريد، واتساب، الموقع والروابط الاجتماعية محفوظة داخل ملف <b>contact.html</b> فقط.</p></div>
      <a className="button button--primary" href={contactUrl}>فتح صفحة التواصل <ExternalLink size={16} /></a>
    </section>
  </div>
}
