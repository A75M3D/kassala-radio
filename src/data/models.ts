export type BroadcastStatus = 'live' | 'offline'

export type SiteSettings = {
  stationName: string
  tagline: string
  description: string
  logoUrl: string
  streamUrl: string
  streamStatus: BroadcastStatus
  phone: string
  email: string
  location: string
  whatsapp: string
  facebook: string
  youtube: string
}

export type Program = {
  id: string
  title: string
  description: string
  presenter: string
  topic: string
  startTime: string
  endTime: string
  day: string
  date: string
  imageUrl: string
  accent: string
  published: boolean
}

export type NewsItem = {
  id: string
  title: string
  excerpt: string
  content: string
  date: string
  category: string
  imageUrl: string
  published: boolean
}

export type AppData = {
  settings: SiteSettings
  programs: Program[]
  news: NewsItem[]
}

export type DataMode = 'demo' | 'firebase'
