export const registerServiceWorker = () => {
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => undefined))
  }
}

export const updateMediaSession = (title: string, artist: string, isPlaying: boolean) => {
  if (!('mediaSession' in navigator)) return
  navigator.mediaSession.metadata = new MediaMetadata({
    title,
    artist,
    album: 'إذاعة وتلفزيون كسلا',
    artwork: [{ src: '/icons/radio-mark.svg', sizes: 'any', type: 'image/svg+xml' }],
  })
  navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused'
}
