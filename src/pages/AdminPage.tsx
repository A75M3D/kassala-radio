import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, BarChart3, Check, Cloud, ExternalLink, ImagePlus, Link2, LogIn, LogOut, Pencil, Plus, Radio, Save, Settings2, Trash2, Upload, X } from 'lucide-react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { useApp } from '../app/AppContext'
import type { NewsItem, Program, SiteSettings } from '../data/models'
import { firebaseAuth, firebaseEnabled } from '../lib/firebase'

const DEMO_EMAIL = 'admin@kassala.radio'
const DEMO_PASSWORD = 'kassala2026'
const blankProgram: Program = { id: '', title: '', description: '', presenter: '', topic: '', startTime: '07:00', endTime: '08:00', day: 'اليوم', date: '2026-11-30', imageUrl: '', accent: '#c9273b', published: true }
const blankNews: NewsItem = { id: '', title: '', excerpt: '', content: '', date: '30 نوفمبر 2026', category: 'من الإذاعة', imageUrl: '', published: true }

function fileToDataUrl(file: File) { return new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(file) }) }

export function AdminPage() {
  const { data, dataMode, refreshData, updateData, saveProgram, deleteProgram, saveNews, deleteNews } = useApp()
  const [authenticated, setAuthenticated] = useState(() => sessionStorage.getItem('kassala-admin') === 'true')
  const [email, setEmail] = useState(DEMO_EMAIL)
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [activeTab, setActiveTab] = useState<'overview' | 'broadcast' | 'programs' | 'news'>('overview')
  const [programDraft, setProgramDraft] = useState<Program | null>(null)
  const [newsDraft, setNewsDraft] = useState<NewsItem | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!firebaseEnabled || !firebaseAuth) return
    return onAuthStateChanged(firebaseAuth, (user) => {
      if (user && sessionStorage.getItem('kassala-admin') === 'true') void refreshData()
      if (!user) {
        sessionStorage.removeItem('kassala-admin')
        setAuthenticated(false)
        void refreshData()
      }
    })
  }, [refreshData])

  const login = async (event: React.FormEvent) => {
    event.preventDefault(); setLoginError('')
    if (!firebaseEnabled) {
      if (email === DEMO_EMAIL && password === DEMO_PASSWORD) { sessionStorage.setItem('kassala-admin', 'true'); setAuthenticated(true) } else setLoginError('بيانات الوضع التجريبي غير صحيحة. استخدم الحساب الظاهر أسفل الحقول.')
      return
    }
    if (!firebaseAuth) return
    try { await signInWithEmailAndPassword(firebaseAuth, email, password); sessionStorage.setItem('kassala-admin', 'true'); setAuthenticated(true); await refreshData() } catch { setLoginError('تعذر تسجيل الدخول. تحقق من البريد وكلمة المرور في Firebase Authentication.') }
  }

  const logout = async () => { if (firebaseAuth && firebaseEnabled) await signOut(firebaseAuth).catch(() => undefined); sessionStorage.removeItem('kassala-admin'); setAuthenticated(false) }

  if (!authenticated) return <div className="admin-login-page"><div className="admin-login-card"><div className="admin-login-brand"><span><Radio size={22} /></span><div><strong>استوديو الإدارة</strong><small>إذاعة وتلفزيون كسلا</small></div></div><span className="eyebrow">دخول آمن</span><h1>أهلًا بعودتك.</h1><p>أدر البث والبرامج والأخبار من مكان واحد.</p><form onSubmit={login}><label>البريد الإلكتروني<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>كلمة المرور<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>{loginError && <div className="form-error"><AlertCircle size={16} /> {loginError}</div>}<button className="button button--primary button--full" type="submit"><LogIn size={17} /> دخول إلى لوحة الإدارة</button></form>{!firebaseEnabled && <div className="demo-note"><span>وضع تجريبي محلي</span><small>البريد: {DEMO_EMAIL}<br />كلمة المرور: {DEMO_PASSWORD}</small></div>}<a className="back-to-site" href={import.meta.env.BASE_URL}>← العودة للموقع</a></div></div>

  return <div className="admin-page"><div className="container admin-container"><header className="admin-topbar"><div><span className="eyebrow">KASSALA / ADMIN</span><h1>استوديو الإدارة</h1></div><div className="admin-topbar__actions"><span className={`mode-label mode-label--${dataMode}`}><span />{dataMode === 'firebase' ? 'Firebase متصل' : 'بيانات تجريبية'}</span><button className="button button--soft" onClick={logout}><LogOut size={16} /> خروج</button></div></header><div className="admin-layout"><aside className="admin-sidebar"><button className={activeTab === 'overview' ? 'admin-nav admin-nav--active' : 'admin-nav'} onClick={() => setActiveTab('overview')}><BarChart3 size={17} /> نظرة عامة</button><button className={activeTab === 'broadcast' ? 'admin-nav admin-nav--active' : 'admin-nav'} onClick={() => setActiveTab('broadcast')}><Radio size={17} /> إعدادات البث</button><button className={activeTab === 'programs' ? 'admin-nav admin-nav--active' : 'admin-nav'} onClick={() => setActiveTab('programs')}><Settings2 size={17} /> البرامج والجدول</button><button className={activeTab === 'news' ? 'admin-nav admin-nav--active' : 'admin-nav'} onClick={() => setActiveTab('news')}><Cloud size={17} /> الأخبار</button><a className="admin-nav admin-nav--back" href={import.meta.env.BASE_URL}><ExternalLink size={17} /> فتح الموقع</a></aside><main className="admin-main">
{activeTab === 'overview' && <Overview onNavigate={setActiveTab} />}
{activeTab === 'broadcast' && <BroadcastSettings data={data.settings} firebaseConfigured={dataMode === 'firebase'} onSaved={async (settings) => { await updateData({ ...data, settings }); setSaved(true); window.setTimeout(() => setSaved(false), 2200) }} saved={saved} />}
{activeTab === 'programs' && <ContentManager title="البرامج والجدول" count={data.programs.length} type="program" items={data.programs} onAdd={() => setProgramDraft({ ...blankProgram, id: `program-${Date.now()}` })} onEdit={(item) => setProgramDraft(item)} onDelete={deleteProgram} />}
{activeTab === 'news' && <ContentManager title="الأخبار" count={data.news.length} type="news" items={data.news} onAdd={() => setNewsDraft({ ...blankNews, id: `news-${Date.now()}` })} onEdit={(item) => setNewsDraft(item)} onDelete={deleteNews} />}
</main></div></div>{programDraft && <ProgramEditor value={programDraft} onClose={() => setProgramDraft(null)} onSave={async (item) => { await saveProgram(item); setProgramDraft(null) }} />}{newsDraft && <NewsEditor value={newsDraft} onClose={() => setNewsDraft(null)} onSave={async (item) => { await saveNews(item); setNewsDraft(null) }} />}</div>
}

function Overview({ onNavigate }: { onNavigate: (tab: 'broadcast' | 'programs' | 'news') => void }) { const { data, dataMode } = useApp(); return <><div className="admin-welcome"><div><span className="eyebrow">صباح الخير، فريق كسلا</span><h2>كل شيء تحت السيطرة.</h2><p>من هنا تحدّث البث، الجدول والمحتوى في دقائق.</p></div><div className="admin-welcome__signal"><span className="signal-dot" /><strong>{data.settings.streamStatus === 'live' ? 'البث مباشر' : 'البث متوقف'}</strong><small>{data.settings.streamUrl}</small></div></div><div className="stats-grid"><div className="stat-card"><span>حالة البث</span><strong>{data.settings.streamStatus === 'live' ? 'LIVE' : 'OFF'}</strong><small>يتم التحكم في الرابط أدناه</small></div><div className="stat-card"><span>البرامج المنشورة</span><strong>{data.programs.filter((item) => item.published).length}</strong><small>من أصل {data.programs.length} برامج</small></div><div className="stat-card"><span>الأخبار المنشورة</span><strong>{data.news.filter((item) => item.published).length}</strong><small>من أصل {data.news.length} أخبار</small></div><div className="stat-card"><span>مصدر البيانات</span><strong>{dataMode === 'firebase' ? 'FIREBASE' : 'DEMO'}</strong><small>{dataMode === 'firebase' ? 'متصل بـ Firestore' : 'محفوظ على هذا الجهاز'}</small></div></div><div className="admin-shortcuts"><button onClick={() => onNavigate('broadcast')}><Radio size={19} /><span><strong>تحديث رابط البث</strong><small>غيّر الرابط أو حالة LIVE</small></span><span>←</span></button><button onClick={() => onNavigate('programs')}><Settings2 size={19} /><span><strong>إضافة برنامج</strong><small>موعد، مقدم، موضوع وصورة</small></span><span>←</span></button><button onClick={() => onNavigate('news')}><Cloud size={19} /><span><strong>نشر خبر</strong><small>شارك آخر أخبار الإذاعة</small></span><span>←</span></button></div></> }

function BroadcastSettings({ data, onSaved, saved, firebaseConfigured }: { data: SiteSettings; onSaved: (settings: SiteSettings) => Promise<void>; saved: boolean; firebaseConfigured: boolean }) {
  const [draft, setDraft] = useState(data)
  useEffect(() => setDraft(data), [data])
  const change = (key: keyof SiteSettings, value: string) => setDraft((current) => ({ ...current, [key]: value }))

  return <section className="admin-section">
    <div className="admin-section__heading">
      <div><span className="eyebrow">البث والهوية</span><h2>إعدادات الموقع والبث</h2><p>تُحفظ بيانات التواصل في إعدادات الموقع وتظهر للزوار بعد تحديثها.</p></div>
      {saved && <span className="saved-toast"><Check size={16} /> تم الحفظ</span>}
    </div>
    <div className="settings-panel">
      <div className="form-section-title"><Radio size={18} /><span>مصدر البث</span></div>
      <div className="form-grid">
        <label className="form-span-2">رابط البث المباشر<input value={draft.streamUrl} onChange={(event) => change('streamUrl', event.target.value)} placeholder="https://..." dir="ltr" /><small>رابط الصوت المباشر من Caster.fm أو مزود الاستضافة، وليس رابط لوحة التحكم.</small></label>
        <label>حالة البث<select value={draft.streamStatus} onChange={(event) => change('streamStatus', event.target.value)}><option value="live">على الهواء الآن</option><option value="offline">البث متوقف</option></select></label>
      </div>
      <div className="form-section-title"><Settings2 size={18} /><span>هوية المحطة</span></div>
      <div className="form-grid">
        <label>اسم الإذاعة<input value={draft.stationName} onChange={(event) => change('stationName', event.target.value)} /></label>
        <label>العبارة التعريفية<input value={draft.tagline} onChange={(event) => change('tagline', event.target.value)} /></label>
        <label className="form-span-2">النبذة التعريفية<textarea rows={3} value={draft.description} onChange={(event) => change('description', event.target.value)} /></label>
      </div>
      <div className="form-section-title"><Link2 size={18} /><span>بيانات التواصل العامة</span></div>
      <p className="contact-sync-hint">عدّل القنوات الرسمية هنا؛ تُحفظ في Firestore وتظهر تلقائياً للجمهور وعلى الأجهزة الأخرى عند تفعيل Firebase.</p>
      {!firebaseConfigured && <div className="contact-sync-warning"><AlertCircle size={17} /><span>Firebase غير مهيأ في هذه النسخة؛ الحفظ محلي على هذا الجهاز فقط. أضف متغيرات Firebase الستة إلى GitHub Actions لتفعيل المزامنة العامة.</span></div>}
      <div className="form-grid">
        <label>رقم الهاتف<input type="tel" inputMode="tel" value={draft.phone} onChange={(event) => change('phone', event.target.value)} placeholder="+249 ..." dir="ltr" /></label>
        <label>البريد الإلكتروني<input type="email" value={draft.email} onChange={(event) => change('email', event.target.value)} placeholder="name@example.com" dir="ltr" /></label>
        <label>واتساب (رقم دولي أو رابط)<input value={draft.whatsapp} onChange={(event) => change('whatsapp', event.target.value)} placeholder="+249 ... أو https://wa.me/..." dir="ltr" /></label>
        <label>الموقع<input value={draft.location} onChange={(event) => change('location', event.target.value)} placeholder="المدينة / العنوان" /></label>
        <label>رابط Facebook<input value={draft.facebook} onChange={(event) => change('facebook', event.target.value)} placeholder="https://facebook.com/..." dir="ltr" /></label>
        <label>رابط YouTube<input value={draft.youtube} onChange={(event) => change('youtube', event.target.value)} placeholder="https://youtube.com/..." dir="ltr" /></label>
      </div>
      <div className="form-actions"><button className="button button--primary" onClick={() => onSaved(draft)}><Save size={16} /> حفظ الإعدادات</button></div>
    </div>
    <div className="admin-info-callout"><AlertCircle size={18} /><div><strong>تنبيه مهم حول البث</strong><p>إيقاف هذا الزر يغيّر حالة العرض في الموقع ويوقف المشغل للمستمعين الجدد فقط. الإيقاف الفعلي للبث العام يتم من برنامج الإرسال أو لوحة Caster.fm.</p></div></div>
  </section>
}
type ProgramManagerProps = { title: string; count: number; type: 'program' | 'news'; items: Program[] | NewsItem[]; onAdd: () => void; onEdit: (item: Program & NewsItem) => void; onDelete: (id: string) => Promise<void> }
function ContentManager({ title, count, type, items, onAdd, onEdit, onDelete }: ProgramManagerProps) { return <section className="admin-section"><div className="admin-section__heading"><div><span className="eyebrow">إدارة المحتوى</span><h2>{title}</h2><p>{count} عناصر محفوظة ويمكن تعديلها في أي وقت.</p></div><button className="button button--primary" onClick={onAdd}><Plus size={17} /> {type === 'program' ? 'إضافة برنامج' : 'إضافة خبر'}</button></div><div className="admin-content-list">{items.map((item) => <div className="admin-content-row" key={item.id}><div className="admin-content-thumb" style={{ backgroundImage: item.imageUrl ? `url(${item.imageUrl})` : undefined }} /> <div className="admin-content-info"><strong>{item.title}</strong><span>{type === 'program' ? `${(item as Program).startTime} · ${(item as Program).presenter}` : `${(item as NewsItem).category} · ${(item as NewsItem).date}`}</span></div><span className={`publish-state ${item.published ? 'publish-state--on' : ''}`}>{item.published ? 'منشور' : 'مخفي'}</span><button className="icon-button" onClick={() => onEdit(item as Program & NewsItem)} aria-label="تعديل"><Pencil size={16} /></button><button className="icon-button icon-button--danger" onClick={() => onDelete(item.id)} aria-label="حذف"><Trash2 size={16} /></button></div>)}</div></section> }

function ProgramEditor({ value, onClose, onSave }: { value: Program; onClose: () => void; onSave: (item: Program) => Promise<void> }) { const [draft, setDraft] = useState(value); const change = (key: keyof Program, val: string | boolean) => setDraft((current) => ({ ...current, [key]: val })); const upload = async (file: File) => change('imageUrl', await fileToDataUrl(file)); return <EditorShell title="برنامج جديد" onClose={onClose} onSave={() => onSave(draft)}><div className="form-grid"><label>اسم البرنامج<input value={draft.title} onChange={(e) => change('title', e.target.value)} required /></label><label>المقدم<input value={draft.presenter} onChange={(e) => change('presenter', e.target.value)} required /></label><label>الموضوع<input value={draft.topic} onChange={(e) => change('topic', e.target.value)} /></label><label>اليوم<input value={draft.day} onChange={(e) => change('day', e.target.value)} /></label><label>التاريخ<input type="date" value={draft.date} onChange={(e) => change('date', e.target.value)} /></label><label>من<input type="time" value={draft.startTime} onChange={(e) => change('startTime', e.target.value)} /></label><label>إلى<input type="time" value={draft.endTime} onChange={(e) => change('endTime', e.target.value)} /></label><label className="form-span-2">الوصف<textarea rows={3} value={draft.description} onChange={(e) => change('description', e.target.value)} /></label><label className="form-span-2">صورة البرنامج<div className="upload-field"><input type="url" value={draft.imageUrl.startsWith('data:') ? '' : draft.imageUrl} onChange={(e) => change('imageUrl', e.target.value)} placeholder="رابط صورة أو ارفع ملفًا" dir="ltr" /><label className="upload-button"><Upload size={15} /> رفع صورة<input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} /></label></div></label><label className="toggle-field form-span-2"><input type="checkbox" checked={draft.published} onChange={(e) => change('published', e.target.checked)} /><span /> نشر البرنامج للجمهور</label></div></EditorShell> }

function NewsEditor({ value, onClose, onSave }: { value: NewsItem; onClose: () => void; onSave: (item: NewsItem) => Promise<void> }) { const [draft, setDraft] = useState(value); const change = (key: keyof NewsItem, val: string | boolean) => setDraft((current) => ({ ...current, [key]: val })); const upload = async (file: File) => change('imageUrl', await fileToDataUrl(file)); return <EditorShell title="خبر جديد" onClose={onClose} onSave={() => onSave(draft)}><div className="form-grid"><label className="form-span-2">عنوان الخبر<input value={draft.title} onChange={(e) => change('title', e.target.value)} required /></label><label>التصنيف<input value={draft.category} onChange={(e) => change('category', e.target.value)} /></label><label>تاريخ النشر<input value={draft.date} onChange={(e) => change('date', e.target.value)} /></label><label className="form-span-2">ملخص قصير<textarea rows={2} value={draft.excerpt} onChange={(e) => change('excerpt', e.target.value)} /></label><label className="form-span-2">تفاصيل الخبر<textarea rows={5} value={draft.content} onChange={(e) => change('content', e.target.value)} /></label><label className="form-span-2">صورة الخبر<div className="upload-field"><input type="url" value={draft.imageUrl.startsWith('data:') ? '' : draft.imageUrl} onChange={(e) => change('imageUrl', e.target.value)} placeholder="رابط صورة أو ارفع ملفًا" dir="ltr" /><label className="upload-button"><ImagePlus size={15} /> رفع صورة<input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} /></label></div></label><label className="toggle-field form-span-2"><input type="checkbox" checked={draft.published} onChange={(e) => change('published', e.target.checked)} /><span /> نشر الخبر للجمهور</label></div></EditorShell> }

function EditorShell({ title, onClose, onSave, children }: { title: string; onClose: () => void; onSave: () => Promise<void>; children: React.ReactNode }) { const [saving, setSaving] = useState(false); return <div className="modal-backdrop"><section className="editor-modal"><header><div><span className="eyebrow">استوديو الإدارة</span><h2>{title}</h2></div><button className="icon-button" onClick={onClose}><X size={18} /></button></header><div className="editor-modal__body">{children}</div><footer className="form-actions"><button className="button button--soft" onClick={onClose}>إلغاء</button><button className="button button--primary" disabled={saving} onClick={async () => { setSaving(true); await onSave(); setSaving(false) }}><Save size={16} /> {saving ? 'جارٍ الحفظ...' : 'حفظ ونشر'}</button></footer></section></div> }
