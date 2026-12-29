import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type Rating = { average: number; count: number }

export default function MyRating() {
  const [rating, setRating] = useState<Rating>()

  useEffect(() => {
    async function load() {
      const { data: auth } = await supabase.auth.getSession()
      const me = auth.session?.user.id
      if (!me) return
      const key = `myRating:${me}`

      const { data, error } = await supabase.from('ratings').select('stars').eq('seller_id', me)
      if (error) {
        // offline: show the last value we saw
        const saved = localStorage.getItem(key)
        if (saved) setRating(JSON.parse(saved) as Rating)
        return
      }

      const count = data.length
      const result = { count, average: count ? data.reduce((sum, r) => sum + r.stars, 0) / count : 0 }
      localStorage.setItem(key, JSON.stringify(result))
      setRating(result)
    }
    load()
  }, [])

  if (!rating) return null

  return (
    <p className="font-semibold">
      {rating.count
        ? `★ ${rating.average.toFixed(1)} from ${rating.count} ${rating.count === 1 ? 'rating' : 'ratings'}`
        : 'No ratings yet'}
    </p>
  )
}