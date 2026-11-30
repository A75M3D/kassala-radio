import { CalendarDays, Clock3, Mic2, Play, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../app/AppContext'
import { StatusPill } from '../components/Brand'
import { WhatsAppIcon } from '../components/WhatsAppIcon'
import { getWhatsAppHref } from '../lib/contactLinks'

export function ProgramsPage() {
  const { data } = useApp()
  const programs = data.programs.filter((program) => program.published)
  const whatsappHref = getWhatsAppHref(data.settings.whatsapp)

  return <div className="container page-container">
    <section className="page-intro"><div><span className="eyebrow">الجدول الإذاعي</span><h1>برامجنا، <em>موعدك اليومي</em></h1><p>اختَر ما يناسبك، واعرف من يرافقك على الهواء ومتى يبدأ البرنامج.</p></div><StatusPill status={data.settings.streamStatus} /></section>
    <div className="programs-layout">
      <aside className="programs-aside">
        <div className="aside-card"><CalendarDays size={22} /><strong>اليوم في كسلا</strong><span>30 نوفمبر 2026</span><small>يتغير الجدول باستمرار، تابع هذه الصفحة لمعرفة آخر التحديثات.</small></div>
        <div className="aside-card aside-card--dark"><Mic2 size={21} /><strong>هل لديك اقتراح؟</strong><span>صوتك يهمنا</span>{whatsappHref ? <a href={whatsappHref} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={17} /> أرسل رسالة عبر واتساب</a> : <Link to="/contact">تواصل معنا ←</Link>}</div>
      </aside>
      <div className="program-list">
        {programs.map((program, index) => <article className={`program-card ${index === 0 ? 'program-card--now' : ''}`} key={program.id}>
          <div className="program-card__image" style={{ backgroundImage: `linear-gradient(180deg, transparent 35%, rgba(17,28,45,.78)), url(${program.imageUrl})` }}><span>{index === 0 ? 'ON AIR' : `0${index + 1}`}</span>{index === 0 && <button className="program-card__play" onClick={() => document.querySelector<HTMLButtonElement>('.player-play')?.click()} aria-label="استمع إلى البث"><Play size={17} fill="currentColor" /></button>}</div>
          <div className="program-card__body"><div className="program-card__meta"><span><Clock3 size={14} /> {program.startTime} — {program.endTime}</span><span>{program.day}</span></div><h2>{program.title}</h2><p>{program.description}</p><div className="program-card__footer"><span><UserRound size={15} /> {program.presenter}</span><span className="topic-tag">{program.topic}</span></div></div>
        </article>)}
        {!programs.length && <div className="empty-state"><CalendarDays size={22} /><p>لا توجد برامج منشورة حالياً.</p></div>}
      </div>
    </div>
  </div>
}
