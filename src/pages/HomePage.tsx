import { ArrowLeft, CalendarDays, Clock3, FileDown, Headphones, MessageCircle, Mic2, Newspaper, Pause, Play, Radio, Sparkles, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../app/AppContext'

export function HomePage() {
  const { data, listenerName, isPlaying } = useApp()
  const publishedPrograms = data.programs.filter((program) => program.published)
  const liveProgram = publishedPrograms[0]
  const nextProgram = publishedPrograms[1]
  const latestNews = data.news.find((item) => item.published)

  const togglePlayback = () => document.getElementById('radio-player')?.scrollIntoView({ behavior: 'smooth', block: 'center' })

  return <div className="app-page app-home">
    <section className="app-home__welcome">
      <div>
        <span className="eyebrow"><Sparkles size={13} /> إذاعة وتلفزيون كسلا</span>
        <h1>{listenerName ? `أهلًا ${listenerName}` : 'صوت كسلا، أينما كنت'}</h1>
        <p>مساحتك اليومية للاستماع إلى المدينة ومتابعة حكاياتها.</p>
      </div>
      <span className="app-home__welcome-mark"><Radio size={20} /><b>KS</b></span>
    </section>

    <section className={`app-live-card ${isPlaying ? 'app-live-card--playing' : ''}`} aria-label="مشغل البث المباشر">
      <div className="app-live-card__art" aria-hidden="true">
        <span className="app-live-orbit app-live-orbit--one" />
        <span className="app-live-orbit app-live-orbit--two" />
        <div className="app-live-mark"><Radio size={27} /><div className={`app-live-wave ${isPlaying ? 'is-playing' : ''}`}>{[17, 28, 21, 36, 24, 31, 15].map((height, index) => <i key={index} style={{ height }} />)}</div></div>
      </div>
      <div className="app-live-card__content">
        <span className="app-live-label"><i /> {isPlaying ? 'أنت تستمع الآن' : 'بث إذاعي من كسلا'}</span>
        <h2>{liveProgram?.title ?? 'إذاعة وتلفزيون كسلا'}</h2>
        <p>{liveProgram?.presenter ? `مع ${liveProgram.presenter}` : 'صوت كسلا يصل إليك أينما كنت'}</p>
        <div className="app-live-card__meta"><span><Headphones size={15} /> بث مباشر</span><span>FM / DIGITAL</span></div>
      </div>
      <button className="app-live-play" type="button" onClick={togglePlayback} aria-label="فتح مشغل البث الرسمي">
        {isPlaying ? <Pause size={21} fill="currentColor" /> : <Play size={21} fill="currentColor" />}
        <span>{isPlaying ? 'البث يعمل' : 'استمع الآن'}</span>
      </button>
    </section>

    <section className="app-section app-section--programs">
      <div className="app-section__heading"><div><span className="eyebrow">على جدول الإذاعة</span><h2>برامج تهمّك</h2></div><Link to="/programs" className="app-section__link">كل البرامج <ArrowLeft size={15} /></Link></div>
      <div className="app-program-grid">
        {[liveProgram, nextProgram].filter(Boolean).map((program, index) => <article className={`app-program-card ${index === 0 ? 'app-program-card--featured' : ''}`} key={program!.id}>
          <div className="app-program-card__icon">{index === 0 ? <Mic2 size={19} /> : <CalendarDays size={19} />}</div>
          <span className="eyebrow">{index === 0 ? 'على الهواء' : 'التالي على الجدول'}</span>
          <h3>{program!.title}</h3>
          <p>{program!.topic}</p>
          <div className="app-program-card__footer"><span><Clock3 size={14} /> {program!.startTime} — {program!.endTime}</span><span><UserRound size={14} /> {program!.presenter}</span></div>
        </article>)}
      </div>
    </section>

    {latestNews && <section className="app-section app-section--news">
      <div className="app-section__heading"><div><span className="eyebrow">من غرفة الأخبار</span><h2>آخر أخبار كسلا</h2></div><Link to="/news" className="app-section__link">كل الأخبار <ArrowLeft size={15} /></Link></div>
      <Link to="/news" className="app-news-preview">
        <span className="app-news-preview__icon"><Newspaper size={20} /></span>
        <span className="app-news-preview__body"><small>{latestNews.category} · {latestNews.date}</small><strong>{latestNews.title}</strong><span>{latestNews.excerpt}</span></span>
        <ArrowLeft size={17} className="app-news-preview__arrow" />
      </Link>
    </section>}

    <section className="app-developer-spotlight" aria-label="الملف المهني لمطور التطبيق">
      <img className="app-developer-spotlight__portrait" src={`${import.meta.env.BASE_URL}images/developer-ahmed.webp`} alt="صورة المهندس أحمد عبد الكريم" loading="lazy" decoding="async" />
      <div className="app-developer-spotlight__copy">
        <span className="eyebrow">المطور والمؤسس</span>
        <h2 dir="ltr">ENG. AHMED ABDOELKREEM</h2>
        <p dir="ltr">Web &amp; Application Developer · Founder &amp; CEO</p>
        <small>مؤسس <b>Branzar.com</b> وتطبيق «سوقنا السوداني – Branzar» على Google Play.</small>
      </div>
      <div className="app-developer-spotlight__actions">
        <a className="app-developer-spotlight__profile" href={`${import.meta.env.BASE_URL}dev.html`}><FileDown size={15} /> الملف المهني والسيرة</a>
        <a className="app-developer-spotlight__whatsapp" href="https://wa.me/249924299798" target="_blank" rel="noopener noreferrer"><MessageCircle size={15} /> واتساب</a>
      </div>
    </section>

    <section className="app-contact-quick" aria-label="تواصل مع إذاعة كسلا">
      <div className="app-contact-quick__copy"><Radio size={22} /><div><span className="eyebrow">نحن نسمعك</span><strong>قنوات التواصل الرسمية</strong><small>اكتشف الموقع والحسابات الاجتماعية لإذاعة كسلا.</small></div></div>
      <div className="app-contact-quick__actions"><Link to="/contact">فتح بيانات التواصل <ArrowLeft size={15} /></Link></div>
    </section>
  </div>
}
