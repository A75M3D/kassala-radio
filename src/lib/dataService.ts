import type { AppData, NewsItem, Program, SiteSettings } from '../data/models'
import { DEFAULT_DATA, RADIO_STREAM_URL } from '../data/defaultData'
import { firebaseEnabled as firebaseConfigured } from './firebaseConfig'

const STORAGE_KEY = 'kassala-radio-data-v1'

const normalizeStreamUrl = (streamUrl: string | undefined) => {
  const value = streamUrl?.trim()
  if (!value || value === 'http://morcast.caster.fm:17124/MkNVe' || value === 'https://stream.zeno.fm/0r0xa792kwzuv' || value.includes('khartoumradio.radiostream123.com') || value.includes('fdsfdsfdsf.radio12345.com')) return RADIO_STREAM_URL
  return value
}

const readLocal = (): AppData => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return structuredClone(DEFAULT_DATA)
    const parsed = JSON.parse(raw) as Partial<AppData>
    const savedSettings = { ...DEFAULT_DATA.settings, ...(parsed.settings ?? {}) }
    savedSettings.streamUrl = normalizeStreamUrl(savedSettings.streamUrl)
    return {
      settings: savedSettings,
      programs: parsed.programs?.length ? parsed.programs : DEFAULT_DATA.programs,
      news: parsed.news?.length ? parsed.news : DEFAULT_DATA.news,
    }
  } catch {
    return structuredClone(DEFAULT_DATA)
  }
}

const writeLocal = (data: AppData) => localStorage.setItem(STORAGE_KEY, JSON.stringify(data))

const readFirebase = async (): Promise<AppData> => {
  const [{ collection, doc, getDocs, getDoc, query, where }, { firestore, firebaseAuth }] = await Promise.all([
    import('firebase/firestore'),
    import('./firebase'),
  ])
  if (!firestore) return readLocal()

  const readContent = async (collectionName: 'programs' | 'news') => {
    const contentRef = collection(firestore, collectionName)
    if (firebaseAuth?.currentUser) {
      try {
        return await getDocs(contentRef)
      } catch {
        // Non-admin authenticated users still receive public, published records.
      }
    }
    return getDocs(query(contentRef, where('published', '==', true)))
  }

  const [settingsSnapshot, programsSnapshot, newsSnapshot] = await Promise.all([
    getDoc(doc(firestore, 'settings', 'site')),
    readContent('programs'),
    readContent('news'),
  ])
  const firebaseSettings = { ...DEFAULT_DATA.settings, ...(settingsSnapshot.data() as Partial<SiteSettings> | undefined) }
  firebaseSettings.streamUrl = normalizeStreamUrl(firebaseSettings.streamUrl)
  return {
    settings: firebaseSettings,
    programs: programsSnapshot.docs.length ? programsSnapshot.docs.map((item) => item.data() as Program) : DEFAULT_DATA.programs,
    news: newsSnapshot.docs.length ? newsSnapshot.docs.map((item) => item.data() as NewsItem) : DEFAULT_DATA.news,
  }
}

export const subscribeToSiteSettings = (onSettings: (settings: SiteSettings) => void): (() => void) => {
  if (!firebaseConfigured) return () => undefined
  let cancelled = false
  let unsubscribe: (() => void) | undefined
  void Promise.all([import('firebase/firestore'), import('./firebase')]).then(([{ doc, onSnapshot }, { firestore }]) => {
    if (cancelled || !firestore) return
    unsubscribe = onSnapshot(doc(firestore, 'settings', 'site'), (snapshot) => {
      if (snapshot.exists()) {
        const settings = { ...DEFAULT_DATA.settings, ...(snapshot.data() as Partial<SiteSettings>) }
        settings.streamUrl = normalizeStreamUrl(settings.streamUrl)
        onSettings(settings)
      }
    }, (error) => console.warn('Live site settings sync failed.', error))
  }).catch((error) => console.warn('Could not start live site settings sync.', error))
  return () => {
    cancelled = true
    unsubscribe?.()
  }
}

export const dataMode = (): 'demo' | 'firebase' => firebaseConfigured ? 'firebase' : 'demo'

export const loadData = async (): Promise<AppData> => {
  if (firebaseConfigured) {
    try { return await readFirebase() } catch (error) {
      console.warn('Firebase unavailable, using local demo data.', error)
    }
  }
  return readLocal()
}

export const persistData = async (data: AppData): Promise<void> => {
  writeLocal(data)
  if (!firebaseConfigured) return
  const [{ collection, doc, setDoc }, { firestore }] = await Promise.all([
    import('firebase/firestore'),
    import('./firebase'),
  ])
  if (!firestore) return
  await Promise.all([
    setDoc(doc(firestore, 'settings', 'site'), data.settings),
    ...data.programs.map((item) => setDoc(doc(firestore, 'programs', item.id), item)),
    ...data.news.map((item) => setDoc(doc(firestore, 'news', item.id), item)),
  ])
}

export const removeFirestoreDocument = async (collectionName: 'programs' | 'news', id: string) => {
  if (!firebaseConfigured) return
  const [{ doc, deleteDoc }, { firestore }] = await Promise.all([
    import('firebase/firestore'),
    import('./firebase'),
  ])
  if (firestore) await deleteDoc(doc(firestore, collectionName, id))
}
