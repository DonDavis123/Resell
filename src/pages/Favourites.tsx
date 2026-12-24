import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase'

type Item = { id: string; title: string; price: number; location: string | null }

export default function Favourites() {
  const [items, setItems] = useState<Item[]>()

  useEffect(() => {
    supabase
      .from('favourites')
      .select('ad_id, ads(id, title, price, location)')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) { console.error(error.message); return setItems([]) }
        const rows = data as unknown as { ads: Item | null }[]
        setItems(rows.map(r => r.ads).filter((a): a is Item => a !== null))
      })
  }, [])

  async function remove(id: string) {
    setItems(list => list?.filter(i => i.id !== id))
    const { error } = await supabase.from('favourites').delete().eq('ad_id', id)
    if (error) console.error('Remove failed:', error.message)
  }

  return (
    <main className="mx-auto max-w-md p-4">
      <Link to="/profile" className="text-teal-700">← Back</Link>
      <h1 className="mb-4 mt-2 text-2xl font-bold">Favourites</h1>
      {items?.length === 0 && <p>No favourites yet.</p>}
      <ul className="space-y-3">
        {items?.map(ad => (
          <li key={ad.id} className="flex items-center justify-between rounded-lg border border-gray-300 p-3">
            <Link to={`/ads/${ad.id}`}>
              <p className="font-semibold">{ad.title}</p>
              <p>₹{ad.price} · {ad.location}</p>
            </Link>
            <button type="button" onClick={() => remove(ad.id)}
              aria-label={`Remove ${ad.title} from favourites`} className="p-2 text-2xl text-red-600">♥</button>
          </li>
        ))}
      </ul>
    </main>
  )
}