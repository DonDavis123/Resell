import Dexie, { type EntityTable } from 'dexie'
import { supabase } from './supabase'

export type Photo = { id: string; image_url: string }
type PhotoEdit = { adId: string; userId: string; add: File[]; remove: Photo[]; stamp: number; error?: string }

export const photoDb = new Dexie('resell-photos') as Dexie & { edits: EntityTable<PhotoEdit, 'adId'> }
photoDb.version(1).stores({ edits: 'adId' })

let running = false

export async function syncPhotos() {
  if (running || !navigator.onLine) return
  running = true
  try {
    const { data } = await supabase.auth.getSession()
    const userId = data.session?.user.id
    const waiting = (await photoDb.edits.toArray()).filter(e => e.userId === userId)
    const bucket = supabase.storage.from('product-images')

    for (const edit of waiting) {
      try {
        for (const [i, file] of edit.add.entries()) {
          const path = `${userId}/${edit.adId}/${edit.stamp}-${i}.jpg` // same path on retry
          const upload = await bucket.upload(path, file)
          if (upload.error && !upload.error.message.toLowerCase().includes('already exists')) throw upload.error

          const url = bucket.getPublicUrl(path).data.publicUrl
          const found = await supabase.from('ad_images').select('id').eq('image_url', url).limit(1)
          if (found.error) throw found.error
          if (found.data.length === 0) {
            const { error } = await supabase.from('ad_images').insert({ ad_id: edit.adId, image_url: url })
            if (error) throw error
          }
        }

        if (edit.remove.length > 0) {
          const { error } = await supabase.from('ad_images').delete().in('id', edit.remove.map(p => p.id))
          if (error) throw error
          await bucket.remove(edit.remove.map(p => p.image_url.split('/product-images/')[1]))
        }

        await photoDb.edits.delete(edit.adId)
      } catch (e) {
                console.error(e) // stays queued and is retried later
        await photoDb.edits.update(edit.adId, { error: (e as { message?: string }).message ?? String(e) })
      }
    }
  } finally {
    running = false
  }
}

export async function savePhotos(adId: string, add: File[], remove: Photo[]) {
  const { data } = await supabase.auth.getSession()
  const userId = data.session?.user.id
  if (!userId) throw new Error('Not logged in')
  await photoDb.edits.put({ adId, userId, add, remove, stamp: Date.now() })
  void syncPhotos()
}

window.addEventListener('online', () => void syncPhotos())
supabase.auth.onAuthStateChange(() => { setTimeout(syncPhotos, 0) })