import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { categories as fallback } from '../data/categories'

const KEY = 'categories'

function loadCached(): string[] {
  try {
    const cached = localStorage.getItem(KEY)
    if (cached) return JSON.parse(cached) as string[]
  } catch { /* use the built-in list */ }
  return [...fallback]
}

export function useCategories() {
  const [names, setNames] = useState(loadCached)

  useEffect(() => {
    supabase.from('categories').select('name').order('name').then(({ data, error }) => {
      if (error || !data?.length) return // offline or failed: keep the current list
      const list = data.map(row => String(row.name))
      list.sort((a, b) => Number(a === 'Other') - Number(b === 'Other'))
      setNames(list)
      try { localStorage.setItem(KEY, JSON.stringify(list)) } catch { /* storage blocked */ }
    })
  }, [])

  return names
}