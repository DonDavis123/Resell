import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Heart } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Ad = { id: string; title: string; price: number; location: string; ad_images: { image_url: string }[] }

export default function Landing() {
  const [ads, setAds] = useState<Ad[]>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    supabase.from('ads')
      .select('id, title, price, location, ad_images(image_url)')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setFailed(true)
        else setAds(data)
      })
  }, [])

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between p-4">
        <span className="text-2xl font-extrabold text-teal-800">ReSell</span>
        <nav className="flex gap-2">
          <Link to="/login" className="rounded-xl px-4 py-2 font-semibold">Log in</Link>
          <Link to="/signup" className="rounded-xl bg-teal-800 px-4 py-2 font-bold text-white">Sign up</Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 pb-12">
        <section className="rounded-3xl bg-teal-900 p-8 text-white md:p-14">
          <h1 className="text-3xl font-extrabold md:text-5xl">Good things, close to home</h1>
          <p className="mt-3 max-w-xl text-teal-100">Buy and sell used items with people near you. Chat directly with sellers.</p>
          <Link to="/login" className="mt-6 inline-block rounded-xl bg-amber-300 px-6 py-3 font-bold text-teal-950">
            Post a free ad
          </Link>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-extrabold">All ads</h2>
          {failed && <p>Could not load ads. Check your connection.</p>}
          {!failed && !ads && <p>Loading...</p>}
          {ads?.length === 0 && <p>No ads yet. Be the first to post one.</p>}

          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {ads?.map(ad => (
              <li key={ad.id} className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <Link to={`/ads/${ad.id}`} className="block">
                  {ad.ad_images[0]
                    ? <img src={ad.ad_images[0].image_url} alt="" loading="lazy" className="aspect-square w-full object-cover" />
                    : <div className="aspect-square bg-slate-100" />}
                  <div className="p-3">
                    <p className="font-bold">₹{Number(ad.price).toLocaleString('en-IN')}</p>
                    <p className="truncate">{ad.title}</p>
                    <p className="truncate text-sm text-slate-500">{ad.location}</p>
                  </div>
                </Link>
                <Link to="/login" aria-label={`Log in to save ${ad.title}`} className="absolute right-2 top-2 rounded-full bg-white p-2 shadow">
                  <Heart size={18} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  )
}