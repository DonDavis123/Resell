import Dexie, { type EntityTable } from 'dexie'
import { supabase } from './supabase'

type PendingRating = { id: string; sellerId: string; userId: string; stars: number }

export const ratingDb = new Dexie('resell-ratings') as Dexie & { ratings: EntityTable<PendingRating, 'id'> }
ratingDb.version(1).stores({ ratings: 'id, sellerId' })

let running = false

export async function syncRatings() {
  if (running || !navigator.onLine) return
  running = true
  try {
    const { data } = await supabase.auth.getSession()
    const userId = data.session?.user.id
    const waiting = (await ratingDb.ratings.toArray()).filter(r => r.userId === userId)

    for (const r of waiting) {
      const { error } = await supabase.from('ratings')
        .upsert({ seller_id: r.sellerId, buyer_id: r.userId, stars: r.stars }, { onConflict: 'seller_id,buyer_id' })
      // drop it if sent, or if retrying can't help
      if (!error || ['23503', '42501'].includes(error.code)) await ratingDb.ratings.delete(r.id)
    }
  } finally {
    running = false
  }
}

export async function saveRating(sellerId: string, userId: string, stars: number) {
  await ratingDb.ratings.put({ id: `${userId}:${sellerId}`, sellerId, userId, stars })
  void syncRatings()
}

window.addEventListener('online', () => void syncRatings())
supabase.auth.onAuthStateChange(() => { setTimeout(syncRatings, 0) })