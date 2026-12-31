import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { Star } from 'lucide-react'
import { ratingDb, saveRating } from '../lib/ratings'
import { supabase } from '../lib/supabase'

type Data = {
  me?: string; name: string; average: number; count: number; myStars: number; canRate: boolean
  ads: { id: string; title: string; price: number }[]
}

async function load(sellerId: string): Promise<Data | undefined> {
  const { data: auth } = await supabase.auth.getSession()
  const me = auth.session?.user.id // undefined for guests
  const key = `seller:${me ?? 'guest'}:${sellerId}`

  const [profile, ratings, chats, ads] = await Promise.all([
    supabase.from('profiles').select('full_name').eq('id', sellerId).maybeSingle(),
    supabase.from('ratings').select(me ? 'buyer_id, stars' : 'stars').eq('seller_id', sellerId),
    me
      ? supabase.from('chats').select('id, messages!inner(sender_id)')
          .eq('seller_id', sellerId).eq('buyer_id', me).eq('messages.sender_id', me).limit(1)
      : Promise.resolve({ data: [] as { id: string }[], error: null }),
    supabase.from('ads').select('id, title, price').eq('seller_id', sellerId).eq('status', 'active'),
  ])

  // offline: show what we saw last time
  if (profile.error || ratings.error || chats.error || ads.error) {
    const saved = localStorage.getItem(key)
    return saved ? (JSON.parse(saved) as Data) : undefined
  }

  const stars = ratings.data as unknown as { buyer_id?: string; stars: number }[]
  const count = stars.length
  const result: Data = {
    me,
    name: profile.data?.full_name || 'Seller',
    average: count ? stars.reduce((sum, r) => sum + r.stars, 0) / count : 0,
    count,
    myStars: me ? stars.find(r => r.buyer_id === me)?.stars ?? 0 : 0,
    canRate: chats.data.length > 0,
    ads: ads.data,
  }
  localStorage.setItem(key, JSON.stringify(result))
  return result
}

export default function SellerProfile() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState<Data>()
  const [loading, setLoading] = useState(true)
  const pending = useLiveQuery(() => ratingDb.ratings.where('sellerId').equals(id).first(), [id])
  const isPending = Boolean(pending)

  // reload after a waiting rating is sent
  useEffect(() => {
    load(id).then(result => {
      setData(result)
      setLoading(false)
    })
  }, [id, isPending])

  const me = data?.me
  const myStars = me ? pending?.stars ?? data.myStars : 0

  return (
    <main className="mx-auto max-w-md space-y-4 p-4">
      <button type="button" onClick={() => navigate(-1)} className="text-teal-700">← Back</button>

      {!data && <p>{loading ? 'Loading...' : 'Could not load this seller. Check your connection.'}</p>}

      {data && (
        <>
          <h1 className="text-2xl font-bold">{data.name}</h1>
          <p>{data.count ? `★ ${data.average.toFixed(1)} from ${data.count} rating(s)` : 'No ratings yet'}</p>

          {me && data.canRate ? (
            <div>
              <p className="font-semibold">Your rating</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button" onClick={() => saveRating(id, me, n)}
                    aria-label={`Rate ${n} out of 5`} aria-pressed={myStars === n} className="p-1 text-amber-500">
                    <Star size={28} fill={n <= myStars ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
              {isPending && <p role="status" className="text-sm text-slate-500">Saved. It will be sent when you're online.</p>}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              {me ? 'Message this seller to be able to rate them.' : <Link to="/login" className="underline">Log in to rate this seller.</Link>}
            </p>
          )}

          <h2 className="font-bold">Active ads</h2>
          <ul className="space-y-2">
            {data.ads.map(ad => (
              <li key={ad.id}>
                <Link to={`/ads/${ad.id}`} className="flex justify-between gap-3 rounded-lg border border-slate-200 p-3">
                  <span>{ad.title}</span><span className="font-semibold">₹{ad.price}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}