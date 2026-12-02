import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, BarChart3, Check, Cloud, ExternalLink, ImagePlus, LogIn, LogOut, Pencil, Plus, Radio, Save, Settings2, Trash2, Upload, X } from 'lucide-react'
import { getIdTokenResult, onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { useApp } from '../app/AppContext'
import type { NewsItem, Program, SiteSettings } from '../data/models'
import { firebaseAuth, firebaseEnabled, firestore } from '../lib/firebase'

const PROGRAM_WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
const today = new Date()
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
const blankProgram: Program = { id: '', title: '', description: '', presenter: '', topic: '', startTime: '07:00', endTime: '08:00', day: new Intl.DateTimeFormat('ar', { weekday: 'long' }).format(today), date: localToday, imageUrl: '', accent: '#c9273b', published: true }
const blankNews: NewsItem = { id: '', title: '', excerpt: '', content: '', date: new Date().toLocaleDateString('ar'), category: 'من الإذاعة', imageUrl: '', published: true }

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

const AUTHORIZED_ADMIN_UID = 'BnJAFdrZjgYMP3FxdhHDCL29aMF3'
const AUTHORIZED_ADMIN_EMAIL = 'kslawyhymw@gmail.com'

async function hasAdminAccess(user: User): Promise<boolean> {
  const token = await getIdTokenResult(user)
  if (token.claims.admin === true) return true
  if (user.uid === AUTHORIZED_ADMIN_UID && token.claims.email === AUTHORIZED_ADMIN_EMAIL) return true
  if (!firestore) return false
  const adminDocument = await getDoc(doc(firestore, 'admins', user.uid))
  return adminDocument.exists() && adminDocument.data().role === 'admin'
}

export function AdminPage() {
  const { data, dataMode, refreshData, updateData, saveProgram, deleteProgram, saveNews, deleteNews } = useApp()
  const [authenticated, setAuthenticated] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [signingIn, setSigningIn] = useState(false)
  const [activeTab, setActiveTab] = useState<'overview' | 'broadcast' | 'programs' | 'news'>('overview')
  const [programDraft, setProgramDraft] = useState<Program | null>(null)
  const [newsDraft, setNewsDraft] = useState<NewsItem | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    sessionStorage.removeItem('kassala-admin')
    const auth = firebaseAuth
    if (!firebaseEnabled || !auth) {
      setAuthLoading(false)
      return
    }

    let active = true
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!active) return
      if (!user) {
        setAuthenticated(false)
        setAuthLoading(false)
        return
      }

      setAuthLoading(true)
      void (async () => {
        try {
          const authorized = await hasAdminAccess(user)
          if (!active) return
          if (!authorized) {
            setAuthenticated(false)
            setLoginError(`الحساب غير مخوّل. استخدم ${AUTHORIZED_ADMIN_EMAIL} المرتبط بالمعرّف المصرّح به، أو أنشئ admins/${user.uid} مع role=admin في Firestore.`)
            await signOut(auth)
            return
          }
          setAuthenticated(true)
          setLoginError('')
          await refreshData()
        } catch {
          if (!active) return
          setAuthenticated(false)
          setLoginError('تعذر التحقق من صلاحية المسؤول. تأكد من نشر قواعد Firestore وإضافة دور admin لحسابك.')
          await signOut(auth).catch(() => undefined)
        } finally {
          if (active) setAuthLoading(false)
        }
      })()
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [refreshData])

  const login = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoginError('')
    if (!firebaseEnabled || !firebaseAuth) {
      setLoginError('تسجيل الدخول يتطلب إعداد Firebase؛ لا يوجد دخول تجريبي.')
      return
    }

    setSigningIn(true)
    try {
      await signInWithEmailAndPassword(firebaseAuth, email.trim(), password)
    } catch (error) {
      const code = error instanceof Error && 'code' in error ? String(error.code) : ''
      setLoginError(code === 'auth/unauthorized-domain'
        ? 'أضف a75m3d.github.io إلى النطاقات المصرح بها في Firebase Authentication.'
        : 'تعذر تسجيل الدخول. تحقق من البريد وكلمة المرور في Firebase Authentication.')
    } finally {
      setSigningIn(false)
    }
  }

  const logout = async () => {
    if (firebaseAuth) await signOut(firebaseAuth).catch(() => undefined)
    setAuthenticated(false)
    setLoginError('')
  }

  if (authLoading) return <div className="admin-login-page"><div className="admin-login-card" role="status">جارٍ التحقق من جلسة الإدارة…</div></div>

  if (!authenticated) return <div className="admin-login-page"><div className="admin-login-card">
    <div className="admin-login-brand"><span><Radio size={22} /></span><div><strong>استوديو الإدارة</strong><small>إذاعة وتلفزيون كسلا</small></div></div>
    <span className="eyebrow">دخول آمن</span><h1>أهلًا بعودتك.</h1>
    <p>سجّل الدخول بحسابك الحقيقي في Firebase Authentication.</p>
    {!firebaseEnabled && <div className="form-error" role="alert"><AlertCircle size={16} /> إعداد Firebase غير مكتمل؛ لن يُسمح بالدخول التجريبي.</div>}
    <form onSubmit={login}>
      <label>البريد الإلكتروني<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={!firebaseEnabled || signingIn} /></label>
      <label>كلمة المرور<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required disabled={!firebaseEnabled || signingIn} /></label>
      {loginError && <div className="form-error" role="alert" aria-live="polite"><AlertCircle size={16} /> {loginError}</div>}
      <button className="button button--primary button--full" type="submit" disabled={!firebaseEnabled || signingIn}><LogIn size={17} /> {signingIn ? 'جارٍ تسجيل الدخول…' : 'دخول إلى لوحة الإدارة'}</button>
    </form>
    <a className="back-to-site" href={import.meta.env.BASE_URL}>← العودة للموقع</a>
  </div></div>

  return <div className="admin-page"><div className="container admin-container"><header className="admin-topbar"><div><span className="eyebrow">KASSALA / ADMIN</span><h1>استوديو الإدارة</h1></div><div className="admin-topbar__actions"><span className={`mode-label mode-label--${dataMode}`}><span />{dataMode === 'firebase' ? 'Firebase متصل' : 'بيانات تجريبية'}</span><button className="button button--soft" onClick={logout}><LogOut size={16} /> خروج</button></div></header><div className="admin-layout"><aside className="admin-sidebar"><button className={activeTab === 'overview' ? 'admin-nav admin-nav--active' : 'admin-nav'} onClick={() => setActiveTab('overview')}><BarChart3 size={17} /> نظرة عامة</button><button className={activeTab === 'broadcast' ? 'admin-nav admin-nav--active' : 'admin-nav'} onClick={() => setActiveTab('broadcast')}><Radio size={17} /> إعدادات البث</button><button className={activeTab === 'programs' ? 'admin-nav admin-nav--active' : 'admin-nav'} onClick={() => setActiveTab('programs')}><Settings2 size={17} /> البرامج والجدول</button><button className={activeTab === 'news' ? 'admin-nav admin-nav--active' : 'admin-nav'} onClick={() => setActiveTab('news')}><Cloud size={17} /> الأخبار</button><a className="admin-nav admin-nav--back" href={import.meta.env.BASE_URL}><ExternalLink size={17} /> فتح الموقع</a></aside><main className="admin-main">
  {activeTab === 'overview' && <Overview onNavigate={setActiveTab} />}
  {activeTab === 'broadcast' && <BroadcastSettings data={data.settings} onSaved={async (settings) => { await updateData({ ...data, settings }); setSaved(true); window.setTimeout(() => setSaved(false), 2200) }} saved={saved} />}
  {activeTab === 'programs' && <ContentManager title="البرامج والجدول" count={data.programs.length} type="program" items={data.programs} onAdd={() => setProgramDraft({ ...blankProgram, id: `program-${Date.now()}` })} onEdit={(item) => setProgramDraft(item)} onDelete={deleteProgram} />}
  {activeTab === 'news' && <ContentManager title="الأخبار" count={data.news.length} type="news" items={data.news} onAdd={() => setNewsDraft({ ...blankNews, id: `news-${Date.now()}` })} onEdit={(item) => setNewsDraft(item)} onDelete={deleteNews} />}
  </main></div></div>{programDraft && <ProgramEditor value={programDraft} onClose={() => setProgramDraft(null)} onSave={async (item) => { await saveProgram(item); setProgramDraft(null) }} />}{newsDraft && <NewsEditor value={newsDraft} onClose={() => setNewsDraft(null)} onSave={async (item) => { await saveNews(item); setNewsDraft(null) }} />}</div>
}

function Overview({ onNavigate }: { onNavigate: (tab: 'broadcast' | 'programs' | 'news') => void }) { const { data, dataMode } = useApp(); return <><div className="admin-welcome"><div><span className="eyebrow">صباح الخير، فريق كسلا</span><h2>كل شيء تحت السيطرة.</h2><p>من هنا تحدّث البث، الجدول والمحتوى في دقائق.</p></div><div className="admin-welcome__signal"><span className="signal-dot" /><strong>{data.settings.streamStatus === 'live' ? 'البث مباشر' : 'البث متوقف'}</strong><small>{data.settings.streamUrl}</small></div></div><div className="stats-grid"><div className="stat-card"><span>حالة البث</span><strong>{data.settings.streamStatus === 'live' ? 'LIVE' : 'OFF'}</strong><small>يتم التحكم في الرابط أدناه</small></div><div className="stat-card"><span>البرامج المنشورة</span><strong>{data.programs.filter((item) => item.published).length}</strong><small>من أصل {data.programs.length} برامج</small></div><div className="stat-card"><span>الأخبار المنشورة</span><strong>{data.news.filter((item) => item.published).length}</strong><small>من أصل {data.news.length} أخبار</small></div><div className="stat-card"><span>مصدر البيانات</span><strong>{dataMode === 'firebase' ? 'FIREBASE' : 'DEMO'}</strong><small>{dataMode === 'firebase' ? 'متصل بـ Firestore' : 'محفوظ على هذا الجهاز'}</small></div></div><div className="admin-shortcuts"><button onClick={() => onNavigate('broadcast')}><Radio size={19} /><span><strong>تحديث رابط البث</strong><small>غيّر الرابط أو حالة LIVE</small></span><span>←</span></button><button onClick={() => onNavigate('programs')}><Settings2 size={19} /><span><strong>إضافة برنامج</strong><small>موعد، مقدم، موضوع وصورة</small></span><span>←</span></button><button onClick={() => onNavigate('news')}><Cloud size={19} /><span><strong>نشر خبر</strong><small>شارك آخر أخبار الإذاعة</small></span><span>←</span></button></div></> }

function BroadcastSettings({ data, onSaved, saved }: { data: SiteSettings; onSaved: (settings: SiteSettings) => Promise<void>; saved: boolean }) {
  const [draft, setDraft] = useState(data)
  useEffect(() => setDraft(data), [data])
  const change = (key: keyof SiteSettings, value: string) => setDraft((current) => ({ ...current, [key]: value }))

  return <section className="admin-section">
    <div className="admin-section__heading">
      <div><span className="eyebrow">البث والهوية</span><h2>إعدادات الموقع والبث</h2><p>هذه الصفحة تحفظ إعدادات المحطة والبث العامة فقط. بيانات التواصل ثابتة في contact.html.</p></div>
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
      <div className="admin-info-callout"><AlertCircle size={18} /><div><strong>بيانات التواصل ثابتة</strong><p>لتعديل الهاتف أو البريد أو واتساب أو الموقع أو الروابط الاجتماعية، عدّل كائن CONTACT داخل contact.html فقط. لن تُحفظ هذه البيانات في Firestore.</p></div></div>
      <div className="form-actions"><button className="button button--primary" onClick={() => onSaved(draft)}><Save size={16} /> حفظ الإعدادات</button></div>
    </div>
    <div className="admin-info-callout"><AlertCircle size={18} /><div><strong>تنبيه مهم حول البث</strong><p>إيقاف هذا الزر يغيّر حالة العرض في الموقع ويوقف المشغل للمستمعين الجدد فقط. الإيقاف الفعلي للبث العام يتم من برنامج الإرسال أو لوحة Caster.fm.</p></div></div>
  </section>
}
type ProgramManagerProps = { title: string; count: number; type: 'program' | 'news'; items: Program[] | NewsItem[]; onAdd: () => void; onEdit: (item: Program & NewsItem) => void; onDelete: (id: string) => Promise<void> }
function ContentManager({ title, count, type, items, onAdd, onEdit, onDelete }: ProgramManagerProps) { return <section className="admin-section"><div className="admin-section__heading"><div><span className="eyebrow">إدارة المحتوى</span><h2>{title}</h2><p>{count} عناصر محفوظة ويمكن تعديلها في أي وقت.</p></div><button className="button button--primary" onClick={onAdd}><Plus size={17} /> {type === 'program' ? 'إضافة برنامج' : 'إضافة خبر'}</button></div><div className="admin-content-list">{items.map((item) => <div className="admin-content-row" key={item.id}><div className="admin-content-thumb" style={{ backgroundImage: item.imageUrl ? `url(${item.imageUrl})` : undefined }} /> <div className="admin-content-info"><strong>{item.title}</strong><span>{type === 'program' ? `${(item as Program).startTime} · ${(item as Program).presenter}` : `${(item as NewsItem).category} · ${(item as NewsItem).date}`}</span></div><span className={`publish-state ${item.published ? 'publish-state--on' : ''}`}>{item.published ? 'منشور' : 'مخفي'}</span><button className="icon-button" onClick={() => onEdit(item as Program & NewsItem)} aria-label="تعديل"><Pencil size={16} /></button><button className="icon-button icon-button--danger" onClick={() => onDelete(item.id)} aria-label="حذف"><Trash2 size={16} /></button></div>)}</div></section> }

function ProgramEditor({ value, onClose, onSave }: { value: Program; onClose: () => void; onSave: (item: Program) => Promise<void> }) {
  const [draft, setDraft] = useState(value)
  const change = (key: keyof Program, val: string | boolean) => setDraft((current) => ({ ...current, [key]: val }))
  const updateDate = (date: string) => {
    const day = date ? PROGRAM_WEEKDAYS[new Date(`${date}T12:00:00`).getDay()] ?? '' : ''
    setDraft((current) => ({ ...current, date, ...(day ? { day } : {}) }))
  }
  const upload = async (file: File) => change('imageUrl', await fileToDataUrl(file))

  return (
    <EditorShell title="برنامج جديد" onClose={onClose} onSave={() => onSave(draft)}>
      <div className="form-grid">
        <label>اسم البرنامج<input value={draft.title} onChange={(e) => change('title', e.target.value)} required /></label>
        <label>المقدم<input value={draft.presenter} onChange={(e) => change('presenter', e.target.value)} required /></label>
        <label>الموضوع<input value={draft.topic} onChange={(e) => change('topic', e.target.value)} /></label>
        <label>
          اليوم
          <select value={draft.day} onChange={(e) => change('day', e.target.value)} required>
            {!PROGRAM_WEEKDAYS.includes(draft.day) && <option value={draft.day}>{draft.day} (القيمة الحالية)</option>}
            {PROGRAM_WEEKDAYS.map((day) => <option key={day} value={day}>{day}</option>)}
          </select>
          <small>يُحدَّث اليوم تلقائيًا عند اختيار التاريخ، ويمكن تغييره يدويًا.</small>
        </label>
        <label>التاريخ<input type="date" value={draft.date} onChange={(e) => updateDate(e.target.value)} required /></label>
        <label>من<input type="time" value={draft.startTime} onChange={(e) => change('startTime', e.target.value)} /></label>
        <label>إلى<input type="time" value={draft.endTime} onChange={(e) => change('endTime', e.target.value)} /></label>
        <label className="form-span-2">الوصف<textarea rows={3} value={draft.description} onChange={(e) => change('description', e.target.value)} /></label>
        <label className="form-span-2">
          صورة البرنامج
          <div className="upload-field">
            <input type="url" value={draft.imageUrl.startsWith('data:') ? '' : draft.imageUrl} onChange={(e) => change('imageUrl', e.target.value)} placeholder="رابط صورة أو ارفع ملفًا" dir="ltr" />
            <label className="upload-button"><Upload size={15} /> رفع صورة<input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} /></label>
          </div>
        </label>
        <label className="toggle-field form-span-2"><input type="checkbox" checked={draft.published} onChange={(e) => change('published', e.target.checked)} /><span /> نشر البرنامج للجمهور</label>
      </div>
    </EditorShell>
  )
}

function NewsEditor({ value, onClose, onSave }: { value: NewsItem; onClose: () => void; onSave: (item: NewsItem) => Promise<void> }) { const [draft, setDraft] = useState(value); const change = (key: keyof NewsItem, val: string | boolean) => setDraft((current) => ({ ...current, [key]: val })); const upload = async (file: File) => change('imageUrl', await fileToDataUrl(file)); return <EditorShell title="خبر جديد" onClose={onClose} onSave={() => onSave(draft)}><div className="form-grid"><label className="form-span-2">عنوان الخبر<input value={draft.title} onChange={(e) => change('title', e.target.value)} required /></label><label>التصنيف<input value={draft.category} onChange={(e) => change('category', e.target.value)} /></label><label>تاريخ النشر<input value={draft.date} onChange={(e) => change('date', e.target.value)} /></label><label className="form-span-2">ملخص قصير<textarea rows={2} value={draft.excerpt} onChange={(e) => change('excerpt', e.target.value)} /></label><label className="form-span-2">تفاصيل الخبر<textarea rows={5} value={draft.content} onChange={(e) => change('content', e.target.value)} /></label><label className="form-span-2">صورة الخبر<div className="upload-field"><input type="url" value={draft.imageUrl.startsWith('data:') ? '' : draft.imageUrl} onChange={(e) => change('imageUrl', e.target.value)} placeholder="رابط صورة أو ارفع ملفًا" dir="ltr" /><label className="upload-button"><ImagePlus size={15} /> رفع صورة<input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} /></label></div></label><label className="toggle-field form-span-2"><input type="checkbox" checked={draft.published} onChange={(e) => change('published', e.target.checked)} /><span /> نشر الخبر للجمهور</label></div></EditorShell> }

function EditorShell({ title, onClose, onSave, children }: { title: string; onClose: () => void; onSave: () => Promise<void>; children: React.ReactNode }) { const [saving, setSaving] = useState(false); return <div className="modal-backdrop"><section className="editor-modal"><header><div><span className="eyebrow">استوديو الإدارة</span><h2>{title}</h2></div><button className="icon-button" onClick={onClose}><X size={18} /></button></header><div className="editor-modal__body">{children}</div><footer className="form-actions"><button className="button button--soft" onClick={onClose}>إلغاء</button><button className="button button--primary" disabled={saving} onClick={async () => { setSaving(true); await onSave(); setSaving(false) }}><Save size={16} /> {saving ? 'جارٍ الحفظ...' : 'حفظ ونشر'}</button></footer></section></div> }
