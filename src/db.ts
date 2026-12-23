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
  uploaded?: number // photos uploaded so far, only set while uploading
}

export type AdChanges = { title?: string; price?: number; location?: string; description?: string; status?: string }
export type PendingEdit = { id: string; changes: AdChanges; savedAt: number } // id = ad id
export const AVAILABLE = 'active' // must match the status of an unsold ad

export const db = new Dexie('resell') as Dexie & {
  pendingAds: EntityTable<PendingAd, 'id'>
  pendingEdits: EntityTable<PendingEdit, 'id'>
}

db.version(1).stores({ pendingAds: 'id, createdAt' })
db.version(2).stores({ pendingEdits: 'id' })