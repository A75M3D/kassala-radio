export const registerServiceWorker = () => {
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
      const appBase = new URL(import.meta.env.BASE_URL, window.location.origin)
      const serviceWorkerUrl = new URL('sw.js', appBase)
      navigator.serviceWorker.register(serviceWorkerUrl, { scope: appBase.pathname }).catch(() => undefined)
    })
  }
}

export const updateMediaSession = (title: string, artist: string, isPlaying: boolean) => {
  if (!('mediaSession' in navigator)) return
  navigator.mediaSession.metadata = new MediaMetadata({
    title,
    artist,
    album: 'إذاعة وتلفزيون كسلا',
    artwork: [{ src: `${import.meta.env.BASE_URL}icons/radio-icon-512.png`, sizes: '512x512', type: 'image/png' }],
  })
  navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused'
}

type MediaSessionControls = {
  onPlay: () => void
  onPause: () => void
  onStop: () => void
}

export const configureMediaSession = ({ onPlay, onPause, onStop }: MediaSessionControls) => {
  if (!('mediaSession' in navigator)) return () => undefined
  const handlers: Array<[MediaSessionAction, () => void]> = [
    ['play', onPlay],
    ['pause', onPause],
    ['stop', onStop],
  ]
  handlers.forEach(([action, handler]) => {
    try { navigator.mediaSession.setActionHandler(action, handler) } catch { /* المتصفح قد لا يدعم الأمر */ }
  })
  return () => {
    handlers.forEach(([action]) => {
      try { navigator.mediaSession.setActionHandler(action, null) } catch { /* لا شيء */ }
    })
  }
}
