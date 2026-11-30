import { useEffect, useRef, useState } from 'react'
import { Download, ExternalLink, X } from 'lucide-react'

type InstallChoice = { outcome: 'accepted' | 'dismissed'; platform?: string }
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<InstallChoice>
}

declare global {
  interface Window {
    __kassalaInstallPrompt?: BeforeInstallPromptEvent
  }
}

function isStandalone() {
  return window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
}

export function PwaInstallButton({ compact = false }: { compact?: boolean }) {
  const promptRef = useRef<BeforeInstallPromptEvent | null>(null)
  const [available, setAvailable] = useState(false)
  const [installed, setInstalled] = useState(false)
  const [showHelp, setShowHelp] = useState(false)

  useEffect(() => {
    setInstalled(isStandalone())
    const onPrompt = (event: Event) => {
      event.preventDefault()
      promptRef.current = event as BeforeInstallPromptEvent
      window.__kassalaInstallPrompt = promptRef.current
      setAvailable(true)
    }
    const onInstalled = () => {
      promptRef.current = null
      window.__kassalaInstallPrompt = undefined
      setAvailable(false)
      setInstalled(true)
    }
    const onDisplayModeChange = () => setInstalled(isStandalone())
    const media = window.matchMedia?.('(display-mode: standalone)')

    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    media?.addEventListener?.('change', onDisplayModeChange)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
      media?.removeEventListener?.('change', onDisplayModeChange)
    }
  }, [])

  const install = async () => {
    if (installed) return
    const prompt = promptRef.current ?? window.__kassalaInstallPrompt ?? null
    if (!prompt) {
      setShowHelp(true)
      return
    }
    try {
      await prompt.prompt()
      const choice = await prompt.userChoice
      promptRef.current = null
      window.__kassalaInstallPrompt = undefined
      setAvailable(false)
      if (choice.outcome === 'accepted') setInstalled(true)
      else setShowHelp(true)
    } catch {
      setShowHelp(true)
    }
  }

  const isAppleMobile = (/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && !('MSStream' in window)
  const label = installed ? 'مثبّت على جهازك' : 'ثبّت التطبيق'

  return <>
    <button
      className={`pwa-install-button ${compact ? 'pwa-install-button--compact' : ''} ${installed ? 'pwa-install-button--installed' : ''}`}
      type="button"
      onClick={() => void install()}
      aria-label={label}
      title={available ? 'إضافة إذاعة كسلا إلى الشاشة الرئيسية' : label}
    >
      {installed ? <ExternalLink size={17} aria-hidden="true" /> : <Download size={17} aria-hidden="true" />}
      <span>{label}</span>
    </button>

    {showHelp && !installed && <div className="pwa-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowHelp(false) }}>
      <section className="pwa-install-modal" role="dialog" aria-modal="true" aria-labelledby="pwa-install-title">
        <button className="pwa-modal-close" type="button" onClick={() => setShowHelp(false)} aria-label="إغلاق"><X size={19} /></button>
        <span className="pwa-modal-icon"><Download size={23} /></span>
        <span className="eyebrow">تجربة كسلا على شاشتك</span>
        <h2 id="pwa-install-title">ثبّت إذاعة كسلا كتطبيق ويب</h2>
        <p>استمع بسرعة من الشاشة الرئيسية، مع واجهة مستقلة وسهلة الوصول. التثبيت لا يحتاج إلى متجر تطبيقات.</p>
        <div className="pwa-install-steps">
          {isAppleMobile ? <>
            <div><b>١</b><span>افتح الرابط في Safari، ثم اضغط زر المشاركة.</span></div>
            <div><b>٢</b><span>اختر «إضافة إلى الشاشة الرئيسية» ثم اضغط «إضافة».</span></div>
          </> : /android/i.test(navigator.userAgent) ? <>
            <div><b>١</b><span>افتح قائمة المتصفح ⋮ وأنت على رابط إذاعة كسلا.</span></div>
            <div><b>٢</b><span>اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</span></div>
          </> : <>
            <div><b>١</b><span>افتح قائمة التثبيت في شريط عنوان المتصفح، إن ظهرت.</span></div>
            <div><b>٢</b><span>أو افتح قائمة المتصفح واختر «تثبيت إذاعة كسلا».</span></div>
          </>}
        </div>
        <button className="button button--primary button--full" type="button" onClick={() => setShowHelp(false)}>حسنًا، فهمت</button>
      </section>
    </div>}
  </>
}
