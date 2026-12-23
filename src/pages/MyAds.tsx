import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase'
import { saveEdit } from '../lib/sync'
import { db } from '../db'

type Ad = { id: string; title: string; price: number; status: string; ad_images: { image_url: string }[] }

export default function MyAds() {
  const [ads, setAds] = useState<Ad[]>([])
  const [message, setMessage] = useState('Loading...')

  useEffect(() => {
    async function load() {
      const { data: auth } = await supabase.auth.getSession()
      const userId = auth.session?.user.id
      if (!userId) return

      const pending = await db.pendingEdits.toArray()
      const { data, error } = await supabase
        .from('ads')
        .select('id, title, price, status, ad_images(image_url)')
        .eq('seller_id', userId)
        .order('created_at', { ascending: false })

      if (error) return setMessage('Could not load your ads. Check your connection.')
      setAds(data.map((ad) => ({ ...ad, ...pending.find((e) => e.id === ad.id)?.changes })))
      setMessage(data.length ? '' : 'You have no ads yet.')
    }
    load()
  }, [])

  async function markSold(id: string) {
    await saveEdit(id, { status: 'sold' })
    setAds((list) => list.map((ad) => (ad.id === id ? { ...ad, status: 'sold' } : ad)))
  }

  async function remove(id: string) {
    if (!confirm('Delete this ad?')) return
    const images = await supabase.from('ad_images').delete().eq('ad_id', id)
    if (images.error) return alert(images.error.message)
    const { error } = await supabase.from('ads').delete().eq('id', id)
    if (error) return alert(error.message)
    setAds((list) => list.filter((ad) => ad.id !== id))
  }

  return (
    <main className="mx-auto max-w-md p-4">
      <h1 className="mb-4 text-2xl font-bold">My Ads</h1>
      {message && <p>{message}</p>}
      <ul className="space-y-3">
        {ads.map((ad) => (
          <li key={ad.id} className="flex gap-3 rounded-lg border border-gray-300 p-3">
            {ad.ad_images[0] && (
              <img src={ad.ad_images[0].image_url} alt="" className="h-20 w-20 rounded object-cover" />
            )}
            <div className="flex-1">
              <p className="font-semibold">{ad.title}</p>
              <p>₹{ad.price} · {ad.status}</p>
              <div className="mt-2 flex gap-4">
                <Link to={`/my-ads/${ad.id}/edit`} aria-label={`Edit ${ad.title}`} className="text-teal-700">
                  Edit
                </Link>
                {ad.status !== 'sold' && (
                  <button type="button" aria-label={`Mark ${ad.title} as sold`} onClick={() => markSold(ad.id)} className="text-teal-700">
                    Mark sold
                  </button>
                )}
                <button type="button" aria-label={`Delete ${ad.title}`} onClick={() => remove(ad.id)} className="text-red-600">
                  Delete
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}