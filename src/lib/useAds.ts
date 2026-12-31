import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { Product } from '../types'

function cached(key: string): Product[] {
  try { return JSON.parse(localStorage.getItem(key) ?? '[]') as Product[] } catch { return [] }
}

export function useAds(search: string, guest = false) {
  // guests see every ad, so keep their cache apart from the logged-in one
  const cacheKey = guest ? 'feed:guest' : 'feed'
  const [ads, setAds] = useState(() => cached(cacheKey))

  useEffect(() => {
    const controller = new AbortController()
    // remove characters that have a special meaning in the filter
    const words = search.replace(/["\\%_*]/g, ' ').toLowerCase().split(/\s+/).filter(Boolean)

    const timer = setTimeout(async () => {
      const { data: auth } = await supabase.auth.getSession()
      const userId = auth.session?.user.id
      if (controller.signal.aborted) return

      let query = supabase.from('ads')
        .select('id, seller_id, title, price, location, latitude, longitude, created_at, categories(name), ad_images(image_url)')
        .eq('status', 'active') // hide sold ads
        .order('created_at', { ascending: false })

      if (userId) query = query.neq('seller_id', userId) // hide my own ads

      // every word must appear in the title or the location
      for (const w of words) query = query.or(`title.ilike."%${w}%",location.ilike."%${w}%"`)

      const { data, error } = await query.abortSignal(controller.signal)
      if (controller.signal.aborted) return // a newer search replaced this one

      if (error) {
        console.error(error.message)
        // offline or failed: search the cached ads instead
        setAds(cached(cacheKey).filter(p => words.every(w => `${p.title} ${p.area}`.toLowerCase().includes(w))))
        return
      }

      let rows = data
      // admins can read hidden ads, so take them out of the feed
      if (auth.session?.user.app_metadata.role === 'admin') {
        const [removed, banned] = await Promise.all([
          supabase.from('removed_ads').select('ad_id'),
          supabase.from('banned_users').select('user_id'),
        ])
        const hiddenAds = new Set(removed.data?.map(r => r.ad_id))
        const hiddenSellers = new Set(banned.data?.map(b => b.user_id))
        rows = data.filter(a => !hiddenAds.has(a.id) && !hiddenSellers.has(a.seller_id))
        if (controller.signal.aborted) return
      }

      const list: Product[] = rows.map(row => ({
        id: row.id,
        title: row.title,
        price: Number(row.price),
        area: row.location ?? '',
        latitude: row.latitude,
        longitude: row.longitude,
        createdAt: row.created_at,
        category: (row.categories as unknown as { name: string } | null)?.name ?? 'Other',
        // cover photo: the first one uploaded (0.jpg)
        image: (row.ad_images.find(i => i.image_url.endsWith('/0.jpg')) ?? row.ad_images[0])?.image_url,
      }))
      setAds(list)
      // cache only the full list, not search results
      if (words.length === 0) {
        try { localStorage.setItem(cacheKey, JSON.stringify(list)) } catch { /* storage full */ }
      }
    }, 300)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [search, cacheKey])

  return ads
}