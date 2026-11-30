export const registerServiceWorker = () => {
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined))
  }
}

export const updateMediaSession = (title: string, artist: string, isPlaying: boolean) => {
  if (!('mediaSession' in navigator)) return
  navigator.mediaSession.metadata = new MediaMetadata({
    title,
    artist,
    album: 'إذاعة وتلفزيون كسلا',
    artwork: [{ src: `${import.meta.env.BASE_URL}icons/radio-mark.svg`, sizes: 'any', type: 'image/svg+xml' }],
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
