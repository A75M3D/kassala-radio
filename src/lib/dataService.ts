import { collection, doc, getDocs, getDoc, setDoc, deleteDoc } from 'firebase/firestore'
import type { AppData, NewsItem, Program, SiteSettings } from '../data/models'
import { DEFAULT_DATA } from '../data/defaultData'
import { firebaseEnabled, firestore } from './firebase'

const STORAGE_KEY = 'kassala-radio-data-v1'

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

export const dataMode = (): 'demo' | 'firebase' => firebaseEnabled ? 'firebase' : 'demo'

export const loadData = async (): Promise<AppData> => {
  if (firebaseEnabled) {
    try { return await readFirebase() } catch (error) {
      console.warn('Firebase unavailable, using local demo data.', error)
    }
  }
  return readLocal()
}

export const persistData = async (data: AppData): Promise<void> => {
  writeLocal(data)
  if (!firebaseEnabled || !firestore) return
  const db = firestore
  await Promise.all([
    setDoc(doc(db, 'settings', 'site'), data.settings),
    ...data.programs.map((item) => setDoc(doc(db, 'programs', item.id), item)),
    ...data.news.map((item) => setDoc(doc(db, 'news', item.id), item)),
  ])
}

export const removeFirestoreDocument = async (collectionName: 'programs' | 'news', id: string) => {
  if (firebaseEnabled && firestore) await deleteDoc(doc(firestore, collectionName, id))
}
