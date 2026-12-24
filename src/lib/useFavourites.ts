import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'

export function useFavourites() {
  const [ids, setIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    let alive = true
    supabase.from('favourites').select('ad_id').then(({ data, error }) => {
      if (error) return console.error('Load favourites failed:', error.message)
      if (alive) setIds(new Set(data.map(r => r.ad_id as string)))
    })
    return () => { alive = false }
  }, [])

  const toggle = useCallback(async (adId: string) => {
    const { data } = await supabase.auth.getSession()
    const userId = data.session?.user.id
    if (!userId) return

    const wasSaved = ids.has(adId)
    const flip = (on: boolean) =>
      setIds(prev => {
        const next = new Set(prev)
        if (on) next.add(adId); else next.delete(adId)
        return next
      })

    flip(!wasSaved) // update the heart immediately

    const { error } = wasSaved
      ? await supabase.from('favourites').delete().eq('ad_id', adId).eq('user_id', userId)
      : await supabase.from('favourites').insert({ user_id: userId, ad_id: adId })

    // 23505 = already saved (double tap), not a real failure
    if (error && error.code !== '23505') {
      console.error('Favourite failed:', error.message)
      flip(wasSaved) // put the heart back
    }
  }, [ids])

  return { ids, toggle }
}