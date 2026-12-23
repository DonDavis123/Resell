import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { Product } from '../types'

function cached(): Product[] {
  try { return JSON.parse(localStorage.getItem('ads') ?? '[]') as Product[] } catch { return [] }
}

export function useAds() {
  const [ads, setAds] = useState(cached)

  useEffect(() => {
    supabase.from('ads')
      .select('id, title, price, location, created_at, categories(name)')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) return console.error(error.message)
        const list: Product[] = data.map(row => ({
          id: row.id,
          title: row.title,
          price: Number(row.price),
          area: row.location ?? '',
          createdAt: row.created_at,
          category: (row.categories as unknown as { name: string } | null)?.name ?? 'Other',
        }))
        setAds(list)
        try { localStorage.setItem('ads', JSON.stringify(list)) } catch { /* storage full */ }
      })
  }, [])

  return ads
}