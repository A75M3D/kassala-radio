import type { AppData, NewsItem, Program, SiteSettings } from '../data/models'
import { DEFAULT_DATA } from '../data/defaultData'

const STORAGE_KEY = 'kassala-radio-data-v1'
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}
const firebaseConfigured = Object.values(firebaseConfig).every(Boolean)

const readLocal = (): AppData => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return structuredClone(DEFAULT_DATA)
    const parsed = JSON.parse(raw) as Partial<AppData>
    const savedSettings = { ...DEFAULT_DATA.settings, ...(parsed.settings ?? {}) }
    if (savedSettings.streamUrl === 'https://stream.zeno.fm/0r0xa792kwzuv') {
      savedSettings.streamUrl = DEFAULT_DATA.settings.streamUrl
    }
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
  const [{ collection, doc, getDocs, getDoc }, { firestore }] = await Promise.all([
    import('firebase/firestore'),
    import('./firebase'),
  ])
  if (!firestore) return readLocal()
  const [settingsSnapshot, programsSnapshot, newsSnapshot] = await Promise.all([
    getDoc(doc(firestore, 'settings', 'site')),
    getDocs(collection(firestore, 'programs')),
    getDocs(collection(firestore, 'news')),
  ])
  return {
    settings: { ...DEFAULT_DATA.settings, ...(settingsSnapshot.data() as Partial<SiteSettings> | undefined) },
    programs: programsSnapshot.docs.length ? programsSnapshot.docs.map((item) => item.data() as Program) : DEFAULT_DATA.programs,
    news: newsSnapshot.docs.length ? newsSnapshot.docs.map((item) => item.data() as NewsItem) : DEFAULT_DATA.news,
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
