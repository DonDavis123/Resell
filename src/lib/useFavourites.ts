import { useEffect, useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { refreshFavourites, toggleFavourite } from './favourites'

export function useFavourites() {
  // the server list with the not-yet-synced taps applied on top
  const list = useLiveQuery(async () => {
    const userId = localStorage.getItem('uid')
    const [saved, pending] = await Promise.all([db.favourites.toArray(), db.pendingFavourites.toArray()])

    const merged = new Map(
      saved.filter(f => f.userId === userId).map(f => [f.id, { ...f, waiting: false }]),
    )
    for (const p of pending.filter(p => p.userId === userId)) {
      if (p.saved) merged.set(p.id, { ...p.ad, userId: p.userId, addedAt: p.savedAt, waiting: true })
      else merged.delete(p.id)
    }
    return [...merged.values()].sort((a, b) => b.addedAt - a.addedAt) // newest first
  })

  useEffect(() => {
    const refresh = () => { refreshFavourites().catch(console.error) }
    refresh()
    window.addEventListener('online', refresh)
    return () => window.removeEventListener('online', refresh)
  }, [])

  const ids = useMemo(() => new Set(list?.map(f => f.id)), [list])
  const items = useMemo(() => list?.filter(f => f.title), [list]) // undefined while loading

  return { ids, items, toggle: toggleFavourite }
}