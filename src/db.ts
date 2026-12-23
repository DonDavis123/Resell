import Dexie, { type EntityTable } from 'dexie'

export type PendingAd = {
  id: string
  title: string
  price: number
  category: string
  location: string
  description: string
  photos: File[]
  createdAt: number
}

export const db = new Dexie('resell') as Dexie & {
  pendingAds: EntityTable<PendingAd, 'id'>
}

db.version(1).stores({ pendingAds: 'id, createdAt' }) // the fields we search by