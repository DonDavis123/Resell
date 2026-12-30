import Dexie, { type EntityTable } from 'dexie'

export type PendingAd = {
  id: string
  title: string
  price: number
  category: string
  location: string
  latitude?: number | null
  longitude?: number | null
  description: string
  photos: File[]
  createdAt: number
  uploaded?: number // photos uploaded so far, only set while uploading
  error?: string
}

export const AVAILABLE = 'active' // must match the status of an unsold ad

export type AdChanges = { title?: string; price?: number;   category_id?: string; location?: string; description?: string; status?: string;   latitude?: number | null
  longitude?: number | null }
export type PendingEdit = { id: string; changes: AdChanges; savedAt: number } // id = ad id
export type FavouriteAd = { id: string; title: string; price: number; location: string | null }
export type Favourite = FavouriteAd & { userId: string; addedAt: number } // copy of the server list, id = ad id
export type PendingFavourite = { id: string; userId: string; saved: boolean; ad: FavouriteAd; savedAt: number } // id = ad id

export const db = new Dexie('resell') as Dexie & {
  pendingAds: EntityTable<PendingAd, 'id'>
  pendingEdits: EntityTable<PendingEdit, 'id'>
  favourites: EntityTable<Favourite, 'id'>
  pendingFavourites: EntityTable<PendingFavourite, 'id'>
}

db.version(1).stores({ pendingAds: 'id, createdAt' })
db.version(2).stores({ pendingEdits: 'id' })
db.version(3).stores({ favourites: 'id' })
db.version(4).stores({ pendingFavourites: 'id' })