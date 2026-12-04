import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Headphones, Pause, Play, Volume2, VolumeX, X, UserRound, RadioTower, Waves } from 'lucide-react'
import { useApp } from '../app/AppContext'
import { configureMediaSession, updateMediaSession } from '../lib/media'
import type { Program } from '../data/models'

const getCurrentProgram = (programs: Program[], now = new Date()) => {
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const scheduledToday = programs.filter((program) => program.published && program.date === today)
  const active = scheduledToday.find((program) => {
    const [startHour, startMinute] = program.startTime.split(':').map(Number)
    const [endHour, endMinute] = program.endTime.split(':').map(Number)
    const start = startHour * 60 + startMinute
    const end = endHour * 60 + endMinute
    return end >= start ? currentMinutes >= start && currentMinutes < end : currentMinutes >= start || currentMinutes < end
  })
  return active ?? scheduledToday.find((program) => program.startTime > `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`) ?? programs.find((program) => program.published)
}

const isExternalRadioPage = (url: string) => {
  try { return new URL(url).hostname.includes('radiostream123.com') }
  catch { return false }
}

export function ListenerModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (name: string) => void }) {
  const [name, setName] = useState('')
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="listener-modal" role="dialog" aria-modal="true" aria-labelledby="listener-title">
      <button className="icon-button modal-close" onClick={onClose} aria-label="إغلاق"><X size={18} /></button>
      <div className="modal-icon"><Headphones size={25} /></div>
      <p className="eyebrow">قبل أن تنضم للبث</p>
      <h2 id="listener-title">ما الاسم الذي نرحب به اليوم؟</h2>
      <p>اكتب اسمك مرة واحدة، وسنبدأ البث لك مباشرة.</p>
      <form onSubmit={(event) => { event.preventDefault(); if (name.trim()) onSubmit(name) }}>
        <label htmlFor="listener-name">اسم المستمع</label>
        <div className="input-with-icon"><UserRound size={17} /><input autoFocus id="listener-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="مثال: أحمد" required minLength={2} /></div>
        <button className="button button--primary button--full" type="submit"><Play size={17} fill="currentColor" /> انضم واستمع الآن</button>
      </form>
    </section>
  </div>
}

export function MainPlayer() {
  const { data, listenerName, isPlaying, setIsPlaying, setListenerName } = useApp()
  const currentProgram = useMemo(() => getCurrentProgram(data.programs), [data.programs])
  const [showNameModal, setShowNameModal] = useState(false)
  const [volume, setVolume] = useState(0.85)
  const [muted, setMuted] = useState(false)
  const [error, setError] = useState(false)
  const [audioLevel, setAudioLevel] = useState(0)
  const audioRef = useRef<HTMLAudioElement>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null)
  const frameRef = useRef<number | null>(null)
  const externalWindowRef = useRef<Window | null>(null)
  const playRef = useRef<() => void>(() => undefined)
  const pauseRef = useRef<() => void>(() => undefined)

  const startMeter = () => {
    const audio = audioRef.current
    if (!audio || typeof window === 'undefined') return
    try {
      const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioContextClass) return
      if (!audioContextRef.current) {
        audio.crossOrigin = 'anonymous'
        audioContextRef.current = new AudioContextClass()
        sourceRef.current = audioContextRef.current.createMediaElementSource(audio)
        analyserRef.current = audioContextRef.current.createAnalyser()
        analyserRef.current.fftSize = 64
        sourceRef.current.connect(analyserRef.current)
        analyserRef.current.connect(audioContextRef.current.destination)
      }
      void audioContextRef.current.resume()
      const analyser = analyserRef.current
      if (!analyser) return
      const values = new Uint8Array(analyser.frequencyBinCount)
      const tick = () => {
        analyser.getByteFrequencyData(values)
        const average = values.reduce((total, value) => total + value, 0) / values.length
        setAudioLevel(Math.min(1, average / 180))
        frameRef.current = window.requestAnimationFrame(tick)
      }
      if (frameRef.current === null) frameRef.current = window.requestAnimationFrame(tick)
    } catch {
      // بعض خوادم البث لا تسمح بـ CORS؛ يبقى المشغل صالحًا مع موجة احتياطية متحركة.
    }
  }

  const stopMeter = () => {
    if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current)
    frameRef.current = null
    setAudioLevel(0)
  }

  const play = () => {
    const audio = audioRef.current
    if (!audio || !data.settings.streamUrl) return
    if (!listenerName) setListenerName('مستمع')
    if (isExternalRadioPage(data.settings.streamUrl)) {
      const existingWindow = externalWindowRef.current
      if (existingWindow && !existingWindow.closed) { existingWindow.focus(); setIsPlaying(true); return }
      const openedWindow = window.open(data.settings.streamUrl, 'kassala-radio-player')
      if (!openedWindow) { setError(true); setIsPlaying(false); return }
      externalWindowRef.current = openedWindow
      setError(false)
      setIsPlaying(true)
      updateMediaSession(data.settings.stationName, 'صفحة الإذاعة الخارجية', true)
      return
    }
    if (audio.src !== data.settings.streamUrl) audio.src = data.settings.streamUrl
    setError(false)
    void audio.play().then(() => { setIsPlaying(true); updateMediaSession(currentProgram?.title ?? data.settings.stationName, currentProgram?.presenter ?? 'بث مباشر من كسلا', true); startMeter() }).catch(() => { setError(true); setIsPlaying(false) })
  }

  const pause = () => {
    if (isExternalRadioPage(data.settings.streamUrl)) {
      externalWindowRef.current?.close()
      externalWindowRef.current = null
      setError(false)
      setIsPlaying(false)
      updateMediaSession(data.settings.stationName, 'صفحة الإذاعة الخارجية', false)
      return
    }
    const audio = audioRef.current
    if (!audio) return
    audio.pause()
    setError(false)
    setIsPlaying(false)
    updateMediaSession(currentProgram?.title ?? data.settings.stationName, currentProgram?.presenter ?? 'بث مباشر من كسلا', false)
    stopMeter()
  }

  playRef.current = play
  pauseRef.current = pause

  useEffect(() => configureMediaSession({ onPlay: () => playRef.current(), onPause: () => pauseRef.current(), onStop: () => pauseRef.current() }), [])
  useEffect(() => () => { stopMeter(); externalWindowRef.current?.close(); audioContextRef.current?.close().catch(() => undefined) }, [])
  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume }, [volume])
  useEffect(() => { if (audioRef.current) audioRef.current.muted = muted }, [muted])

  const joinAndPlay = (name: string) => {
    setListenerName(name)
    setShowNameModal(false)
    window.setTimeout(() => {
      const audio = audioRef.current
      if (!audio) return
      if (isExternalRadioPage(data.settings.streamUrl)) { play(); return }
      audio.src = data.settings.streamUrl
      audio.load()
      setError(false)
      void audio.play().then(() => { setIsPlaying(true); updateMediaSession(currentProgram?.title ?? data.settings.stationName, currentProgram?.presenter ?? 'بث مباشر من كسلا', true); startMeter() }).catch(() => { setError(true); setIsPlaying(false) })
    }, 50)
  }

  return <>
    <audio ref={audioRef} src={isExternalRadioPage(data.settings.streamUrl) ? undefined : data.settings.streamUrl} preload="auto" playsInline onPlay={() => { setIsPlaying(true); updateMediaSession(currentProgram?.title ?? data.settings.stationName, currentProgram?.presenter ?? 'بث مباشر من كسلا', true); startMeter() }} onPause={() => { setIsPlaying(false); updateMediaSession(currentProgram?.title ?? data.settings.stationName, currentProgram?.presenter ?? 'بث مباشر من كسلا', false); stopMeter() }} onError={() => { setError(true); setIsPlaying(false); stopMeter() }} />
    <div className={`player-bar ${isPlaying ? 'player-bar--playing' : ''}`} aria-label="المشغل المصغّر">
      <div className="player-bar__inner">
        <div className="player-now" title={currentProgram ? `${currentProgram.title} — ${currentProgram.presenter}` : data.settings.stationName}><span className="player-now__icon"><RadioTower size={21} /></span><span><small>{currentProgram?.title ?? data.settings.stationName}</small><strong>{currentProgram?.presenter ? `مع ${currentProgram.presenter}` : (isPlaying ? 'أنت تستمع الآن' : 'البث المباشر')}</strong></span></div>
        <div className="player-controls">
          <span className={`player-play-orbit ${isPlaying ? 'player-play-orbit--active' : ''}`} style={{ '--audio-level': audioLevel } as CSSProperties}><i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" /><button className="player-play" onClick={isPlaying ? pause : play} aria-label={isPlaying ? 'إيقاف البث' : 'تشغيل البث'}>{isPlaying ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}</button></span>
          <div className="volume-control"><button className="icon-button" onClick={() => setMuted((value) => !value)} aria-label={muted ? 'إلغاء الكتم' : 'كتم الصوت'}>{muted || volume === 0 ? <VolumeX size={17} /> : <Volume2 size={17} />}</button><input aria-label="مستوى الصوت" type="range" min="0" max="1" step="0.05" value={muted ? 0 : volume} onChange={(event) => { setVolume(Number(event.target.value)); setMuted(false) }} /></div>
        </div>
      </div>
      {error && <p className="player-error"><Waves size={13} /> تعذر الاتصال برابط البث الحالي. يمكنك تحديث الرابط من لوحة الإدارة.</p>}
    </div>
    {showNameModal && <ListenerModal onClose={() => setShowNameModal(false)} onSubmit={joinAndPlay} />}
  </>
}
