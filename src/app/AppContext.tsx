import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AppData, NewsItem, Program } from '../data/models'
import { loadData, persistData, removeFirestoreDocument, dataMode, subscribeToSiteSettings } from '../lib/dataService'
import { updateMediaSession } from '../lib/media'

const LISTENER_KEY = 'kassala-radio-listener'

type AppContextValue = {
  data: AppData
  loading: boolean
  dataMode: 'demo' | 'firebase'
  listenerName: string
  isPlaying: boolean
  setIsPlaying: (value: boolean) => void
  setListenerName: (value: string) => void
  refreshData: () => Promise<void>
  updateData: (next: AppData) => Promise<void>
  saveProgram: (program: Program) => Promise<void>
  deleteProgram: (id: string) => Promise<void>
  saveNews: (news: NewsItem) => Promise<void>
  deleteNews: (id: string) => Promise<void>
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>({ settings: { stationName: '', tagline: '', description: '', logoUrl: '', streamUrl: '', streamStatus: 'offline', phone: '', email: '', location: '', whatsapp: '', facebook: '', youtube: '' }, programs: [], news: [] })
  const [loading, setLoading] = useState(true)
  const [listenerName, setListenerNameState] = useState(() => localStorage.getItem(LISTENER_KEY) ?? '')
  const [isPlaying, setIsPlayingState] = useState(false)

  const refreshData = useCallback(async () => {
    setLoading(true)
    const next = await loadData()
    setData(next)
    setLoading(false)
  }, [])

  useEffect(() => { void refreshData() }, [refreshData])

  useEffect(() => subscribeToSiteSettings((settings) => {
    setData((current) => ({ ...current, settings }))
  }), [])

  const setListenerName = useCallback((value: string) => {
    const cleaned = value.trim()
    setListenerNameState(cleaned)
    if (cleaned) localStorage.setItem(LISTENER_KEY, cleaned)
  }, [])

  const setIsPlaying = useCallback((value: boolean) => {
    setIsPlayingState(value)
    updateMediaSession(data.settings.stationName, listenerName || 'مستمع', value)
  }, [data.settings.stationName, listenerName])

  const updateData = useCallback(async (next: AppData) => {
    setData(next)
    await persistData(next)
  }, [])

  const saveProgram = useCallback(async (program: Program) => {
    const next = { ...data, programs: data.programs.some((item) => item.id === program.id) ? data.programs.map((item) => item.id === program.id ? program : item) : [program, ...data.programs] }
    await updateData(next)
  }, [data, updateData])

  const deleteProgram = useCallback(async (id: string) => {
    const next = { ...data, programs: data.programs.filter((item) => item.id !== id) }
    await updateData(next)
    await removeFirestoreDocument('programs', id)
  }, [data, updateData])

  const saveNews = useCallback(async (news: NewsItem) => {
    const next = { ...data, news: data.news.some((item) => item.id === news.id) ? data.news.map((item) => item.id === news.id ? news : item) : [news, ...data.news] }
    await updateData(next)
  }, [data, updateData])

  const deleteNews = useCallback(async (id: string) => {
    const next = { ...data, news: data.news.filter((item) => item.id !== id) }
    await updateData(next)
    await removeFirestoreDocument('news', id)
  }, [data, updateData])

  const value = useMemo(() => ({ data, loading, dataMode: dataMode(), listenerName, isPlaying, setIsPlaying, setListenerName, refreshData, updateData, saveProgram, deleteProgram, saveNews, deleteNews }), [data, loading, listenerName, isPlaying, setIsPlaying, setListenerName, refreshData, updateData, saveProgram, deleteProgram, saveNews, deleteNews])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp must be used inside AppProvider')
  return value
}
