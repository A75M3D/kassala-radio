import { useEffect, useRef, useState } from 'react'
import { Headphones, Radio, ShieldCheck } from 'lucide-react'

const EMBED_SCRIPT = 'https://cdn.cloud.caster.fm/widgets/embed.js'
const FALLBACK_PUBLIC_TOKEN = '287cd409-f3d5-421f-80b6-d8a415ea6390'
const FALLBACK_CHANNEL_ID = 'a3591256-e078-4bd3-beb7-db3b74f924a3'

declare global {
  interface Window {
    casterfmWidgetsRescan?: () => void
  }
}

export function CloudCasterPlayer() {
  const [scriptError, setScriptError] = useState(false)
  const scriptRequested = useRef(false)
  const publicToken = String(import.meta.env.VITE_CASTER_PUBLIC_TOKEN || FALLBACK_PUBLIC_TOKEN)
  const channelId = String(import.meta.env.VITE_CASTER_CHANNEL_ID || FALLBACK_CHANNEL_ID)

  useEffect(() => {
    const rescan = () => window.casterfmWidgetsRescan?.()
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${EMBED_SCRIPT}"]`)
    if (existing) {
      rescan()
      return
    }
    if (scriptRequested.current) return
    scriptRequested.current = true
    const script = document.createElement('script')
    script.src = EMBED_SCRIPT
    script.async = true
    script.onload = rescan
    script.onerror = () => setScriptError(true)
    document.body.appendChild(script)
  }, [])

  return <section className="caster-player-shell" id="radio-player" aria-label="مشغل إذاعة كسلا">
    <div className="caster-player-shell__heading">
      <div className="caster-player-shell__title"><span className="caster-player-shell__icon"><Radio size={17} /></span><span><strong>البث المباشر</strong><small>إذاعة وتلفزيون كسلا</small></span></div>
      <span className="caster-player-shell__secure"><ShieldCheck size={13} /> مشغل رسمي</span>
    </div>
    <div className="caster-player-widget">
      <div
        className="cstrEmbed"
        data-type="newStreamPlayer"
        data-publicToken={publicToken}
        data-theme="light"
        data-color="e81e4d"
        data-channelId={channelId}
        data-rendered="false"
      >
        <a href="https://www.caster.fm">Shoutcast Hosting</a>
        <a href="https://www.caster.fm">Stream Hosting</a>
        <a href="https://www.caster.fm">Radio Server Hosting</a>
      </div>
      {scriptError && <p className="caster-player-widget__error"><Headphones size={14} /> تعذر تحميل مشغل البث الرسمي. تحقق من اتصال الإنترنت ثم أعد تحميل الصفحة.</p>}
    </div>
  </section>
}
