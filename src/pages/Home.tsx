import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Home as HomeIcon, LogIn, Plus, User } from 'lucide-react'
import Navbar from '../components/Navbar'
import ProductCard from '../components/ProductCard'
import type { Place } from '../components/LocationPicker'
import { areas, distanceKm, pointOf } from '../data/areas'
import { useAds } from '../lib/useAds'
import { useCategories } from '../lib/useCategories'
import { useFavourites } from '../lib/useFavourites'
import type { CategoryFilter, Product, SortKey } from '../types'

function savedPlace(): Place {
  try {
    const place = JSON.parse(localStorage.getItem('place') ?? 'null') as Place | null
    if (place?.latitude != null) return place
  } catch { /* ignore a damaged value */ }
  const [latitude, longitude] = areas['Thrissur Town']
  return { name: 'Thrissur Town', latitude, longitude }
}

export default function Home({ guest = false }: { guest?: boolean }) {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [sort, setSort] = useState<SortKey>('nearest')
  const [maxKm, setMaxKm] = useState(0) // 0 means any distance
  const [myPlace, setMyPlace] = useState(savedPlace)
  const categories = useCategories()
  const products = useAds(search, guest) // search runs in Supabase

  // IDs of favourite ads, stored in Supabase (public.favourites)
  const { ids: saved, toggle } = useFavourites()

  function changePlace(place: Place) {
    setMyPlace(place)
    localStorage.setItem('place', JSON.stringify(place))
  }

  const myPoint = pointOf(myPlace.name, myPlace.latitude, myPlace.longitude)
  const kmTo = (p: Product) => distanceKm(myPoint, pointOf(p.area, p.latitude, p.longitude))

  const sorters: Record<SortKey, (a: Product, b: Product) => number> = {
    nearest: (a, b) => kmTo(a) - kmTo(b),
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  }

  const shown = products
    .filter(p => (category === 'All' || p.category === category)
      && (maxKm === 0 || kmTo(p) <= maxKm))
    .sort(sorters[sort])

  const tab = 'flex flex-col items-center gap-1 py-2 text-xs font-semibold'
  const select = 'min-w-0 truncate rounded-xl border border-slate-300 bg-white px-2 py-2 text-sm font-semibold md:px-3'

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <Navbar search={search} onSearch={setSearch} place={myPlace} onPlaceChange={changePlace} guest={guest} />

      <main className="mx-auto max-w-[1440px] px-4 lg:px-10">
        <section className="mt-4 flex flex-col items-start justify-between gap-4 rounded-3xl bg-teal-900 p-6 text-white md:flex-row md:items-center lg:p-10">
          <div>
            <h1 className="text-2xl font-extrabold md:text-4xl">Good things, close to home</h1>
            <p className="mt-2 text-teal-100">Buy and sell used items with people near you.</p>
          </div>
          <Link to={guest ? '/login' : '/new'} className="shrink-0 rounded-xl bg-amber-300 px-6 py-3 font-bold text-teal-950 hover:bg-amber-200">
            Post a free ad
          </Link>
        </section>

        <h2 className="mt-8 text-xl font-extrabold">Fresh near you</h2>
        <div className="mb-4 mt-3 grid grid-cols-3 gap-2 md:flex">
          <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Category" className={select}>
            <option value="All">All categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={maxKm} onChange={e => setMaxKm(Number(e.target.value))} aria-label="Distance" className={select}>
            <option value={0}>Any distance</option>
            {[5, 10, 25, 50].map(km => <option key={km} value={km}>Within {km} km</option>)}
          </select>
          <select value={sort} onChange={e => setSort(e.target.value as SortKey)} aria-label="Sort items"
            className={`${select} md:ml-auto`}>
            <option value="nearest">Nearest first</option>
            <option value="newest">Newest first</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4 2xl:grid-cols-5">
          {shown.map(p => (
            <ProductCard key={p.id} product={p} saved={saved.has(p.id)}
              onToggle={() => guest ? navigate('/login') : toggle({ id: p.id, title: p.title, price: p.price, location: p.area })} />
          ))}
        </div>
        {shown.length === 0 && <p className="py-12 text-center text-slate-500">No items here yet. Try another search, category or distance.</p>}
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        ReSell, your local marketplace
      </footer>

      <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        <button className={tab} onClick={() => window.scrollTo(0, 0)}><HomeIcon size={20} />Home</button>
        <Link to={guest ? '/login' : '/new'} className={tab}><Plus size={20} />Sell</Link>
        {guest
          ? <Link to="/login" className={tab}><LogIn size={20} />Log in</Link>
          : <Link to="/profile" className={tab}><User size={20} />Profile</Link>}
      </nav>
    </div>
  )
}