import { useEffect, useRef, useState } from 'react'
import { Headphones, Pause, Play, Volume2, VolumeX, X, UserRound, RadioTower } from 'lucide-react'
import { useApp } from '../app/AppContext'
import { configureMediaSession } from '../lib/media'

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
  const [showNameModal, setShowNameModal] = useState(false)
  const [volume, setVolume] = useState(0.85)
  const [muted, setMuted] = useState(false)
  const [error, setError] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const playRef = useRef<() => void>(() => undefined)
  const pauseRef = useRef<() => void>(() => undefined)

  const play = () => {
    if (!listenerName) { setShowNameModal(true); return }
    const audio = audioRef.current
    if (!audio) return
    if (audio.src !== data.settings.streamUrl) audio.src = data.settings.streamUrl
    setError(false)
    void audio.play().then(() => setIsPlaying(true)).catch(() => { setError(true); setIsPlaying(false) })
  }

  const pause = () => {
    const audio = audioRef.current
    if (!audio) return
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
    setError(false)
    setIsPlaying(false)
  }

  playRef.current = play
  pauseRef.current = pause

  useEffect(() => configureMediaSession({
    onPlay: () => playRef.current(),
    onPause: () => pauseRef.current(),
    onStop: () => pauseRef.current(),
  }), [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = volume
  }, [volume])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.muted = muted
  }, [muted])

  const joinAndPlay = (name: string) => {
    setListenerName(name)
    setShowNameModal(false)
    const audio = audioRef.current
    if (!audio) return
    window.setTimeout(() => {
      audio.src = data.settings.streamUrl
      audio.load()
      setError(false)
      void audio.play().then(() => setIsPlaying(true)).catch(() => { setError(true); setIsPlaying(false) })
    }, 50)
  }

  return <>
    <audio ref={audioRef} src={data.settings.streamUrl} preload="none" playsInline onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} onError={() => { setError(true); setIsPlaying(false) }} />
    <div className={`player-bar ${isPlaying ? 'player-bar--playing' : ''}`}>
      <div className="player-bar__inner">
        <div className="player-now"><span className="player-now__icon"><RadioTower size={21} /></span><span><small>{isPlaying ? 'أنت تستمع الآن' : 'البث المباشر'}</small><strong>{data.settings.stationName}</strong></span></div>
        <div className="waveform" aria-hidden="true">{Array.from({ length: 22 }, (_, index) => <i key={index} style={{ '--i': index } as React.CSSProperties} />)}</div>
        <div className="player-controls">
          <button className="player-play" onClick={isPlaying ? pause : play} aria-label={isPlaying ? 'إيقاف البث' : 'تشغيل البث'}>{isPlaying ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}</button>
          <div className="volume-control"><button className="icon-button" onClick={() => setMuted((value) => !value)} aria-label={muted ? 'إلغاء الكتم' : 'كتم الصوت'}>{muted || volume === 0 ? <VolumeX size={17} /> : <Volume2 size={17} />}</button><input aria-label="مستوى الصوت" type="range" min="0" max="1" step="0.05" value={muted ? 0 : volume} onChange={(event) => { setVolume(Number(event.target.value)); setMuted(false) }} /></div>
        </div>
      </div>
      {error && <p className="player-error">تعذر الاتصال برابط البث الحالي. يمكنك تحديث الرابط من لوحة الإدارة.</p>}
    </div>
    {showNameModal && <ListenerModal onClose={() => setShowNameModal(false)} onSubmit={joinAndPlay} />}
  </>
}
