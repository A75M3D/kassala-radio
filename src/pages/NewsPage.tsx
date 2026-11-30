import { ArrowLeft, CalendarDays, X } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../app/AppContext'
import type { NewsItem } from '../data/models'

export function NewsPage() {
  const { data } = useApp()
  const [selected, setSelected] = useState<NewsItem | null>(null)
  const news = data.news.filter((item) => item.published)

  return <div className="container page-container">
    <section className="page-intro"><div><span className="eyebrow">من غرفة الأخبار</span><h1>أخبار <em>كسلا</em></h1><p>قصص المدينة، أخبار الإذاعة، ومساحات جديدة للحوار.</p></div><span className="heading-mark">NEWSROOM / 24</span></section>
    <div className="news-grid">{news.map((item, index) => <article className={`news-card ${index === 0 ? 'news-card--featured' : ''}`} key={item.id} onClick={() => setSelected(item)}>
      <div className="news-card__image" style={{ backgroundImage: `linear-gradient(180deg, transparent 35%, rgba(15,26,41,.88)), url(${item.imageUrl})` }}><span>{item.category}</span><time>{item.date}</time></div>
      <div className="news-card__body"><h2>{item.title}</h2><p>{item.excerpt}</p><button className="text-link" onClick={(event) => { event.stopPropagation(); setSelected(item) }}>اقرأ التفاصيل <ArrowLeft size={15} /></button></div>
    </article>)}</div>
    {!news.length && <div className="empty-state"><CalendarDays size={22} /><p>لا توجد أخبار منشورة حالياً.</p></div>}
    {selected && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}><article className="news-modal">
      <button className="icon-button modal-close" onClick={() => setSelected(null)} aria-label="إغلاق"><X size={18} /></button>
      <div className="news-modal__image" style={{ backgroundImage: `url(${selected.imageUrl})` }} />
      <div className="news-modal__body"><span className="eyebrow">{selected.category} · {selected.date}</span><h2>{selected.title}</h2><p>{selected.content}</p><button className="button button--ghost" onClick={() => setSelected(null)}>إغلاق</button></div>
    </article></div>}
  </div>
}
