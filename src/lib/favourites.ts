import { supabase } from './supabase'
import { db, type FavouriteAd } from '../db'

let running = false // stops two syncs running at once
let writes = 0 // goes up on every upload, so an older download can't overwrite it

async function sessionUserId() {
  const { data } = await supabase.auth.getSession()
  return data.session?.user.id
}

// Saves the tap on this device first, then tries to send it
export async function toggleFavourite({ id, title, price, location }: FavouriteAd) {
  const userId = localStorage.getItem('uid')
  if (!userId) return

  await db.transaction('rw', db.favourites, db.pendingFavourites, async () => {
    const pending = await db.pendingFavourites.get(id)
    const wasSaved = pending?.userId === userId
      ? pending.saved
      : (await db.favourites.get(id))?.userId === userId

    // one row per ad, so only the latest choice is sent
    await db.pendingFavourites.put({
      id, userId, saved: !wasSaved, ad: { id, title, price, location },
      savedAt: Math.max(Date.now(), (pending?.savedAt ?? 0) + 1), // always differs from the last tap
    })
  })

  syncFavourites().catch(console.error)
}

export async function syncFavourites() {
  if (running || !navigator.onLine) return
  running = true
  try {
    const failed = new Set<string>() // tried again on the next sync

    for (;;) {
      // without a valid session, a delete would "succeed" without deleting anything
      const userId = await sessionUserId()
      if (!userId) return

      // read the queue each time, to pick up taps made while syncing
      const queue = await db.pendingFavourites.toArray()
      const item = queue.find(p => p.userId === userId && !failed.has(`${p.id}:${p.savedAt}`))
      if (!item) return

      const { error } = item.saved
        ? await supabase.from('favourites').insert({ user_id: userId, ad_id: item.id })
        : await supabase.from('favourites').delete().eq('ad_id', item.id).eq('user_id', userId)

      const adGone = error?.code === '23503' // the ad was deleted while we were offline
      // 23505 = already saved, not a real failure
      if (error && error.code !== '23505' && !adGone) {
        console.error('Favourite sync failed:', error.message)
        failed.add(`${item.id}:${item.savedAt}`)
        continue
      }

      writes++
      await db.transaction('rw', db.favourites, db.pendingFavourites, async () => {
        if (item.saved && !adGone) {
          await db.favourites.put({ ...item.ad, userId, addedAt: item.savedAt })
        } else {
          await db.favourites.delete(item.id)
        }
        const latest = await db.pendingFavourites.get(item.id)
        if (latest?.savedAt === item.savedAt) await db.pendingFavourites.delete(item.id) // keep newer taps
      })
    }
  } finally {
    running = false
  }
}

// Copies the server list to this device
export async function refreshFavourites(): Promise<void> {
  if (!navigator.onLine) return
  const userId = await sessionUserId()
  if (!userId) return

  const before = writes
  const { data, error } = await supabase
    .from('favourites')
    .select('ad_id, created_at, ads(title, price, location)')
    .eq('user_id', userId)
  if (error) return console.error('Load favourites failed:', error.message)
  if (before !== writes) return refreshFavourites() // changed while downloading

  const rows = data as unknown as {
    ad_id: string
    created_at: string
    ads: Omit<FavouriteAd, 'id'> | null
  }[]

  await db.transaction('rw', db.favourites, async () => {
    await db.favourites.clear()
    await db.favourites.bulkPut(rows.map(r => ({
      id: r.ad_id,
      userId,
      addedAt: Date.parse(r.created_at),
      title: r.ads?.title ?? '', // empty = the ad can't be shown
      price: r.ads?.price ?? 0,
      location: r.ads?.location ?? null,
    })))
  })
}

const syncNow = () => { syncFavourites().catch(console.error) }

window.addEventListener('online', syncNow) // on reconnect

// runs on app start and after logging in
supabase.auth.onAuthStateChange((event, session) => {
  // remembered so favourites can be saved offline, even if the token has expired
  if (session) localStorage.setItem('uid', session.user.id)
  else if (event === 'SIGNED_OUT') localStorage.removeItem('uid')
  if (session) setTimeout(syncNow) // Supabase calls can't be made directly inside this callback
})