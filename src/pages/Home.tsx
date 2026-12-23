import { useState } from 'react'
import { Link } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { Home as HomeIcon, Plus, User } from 'lucide-react'
import Navbar from '../components/Navbar'
import ProductCard from '../components/ProductCard'
import { areas, kmBetween } from '../data/areas'
import { db } from '../db'
import { useAds } from '../lib/useAds'
import { useCategories } from '../lib/useCategories'
import type { CategoryFilter, Product, SortKey } from '../types'

function savedArea() {
  const area = localStorage.getItem('area')
  return area && area in areas ? area : 'Thrissur Town'
}

export default function Home() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [sort, setSort] = useState<SortKey>('nearest')
  const [maxKm, setMaxKm] = useState(0) // 0 means any distance
  const [myArea, setMyArea] = useState(savedArea)
  const categories = useCategories()
  const products = useAds(search) // search runs in Supabase

  // IDs of favourite ads, updates by itself
  const saved = useLiveQuery(() => db.favourites.toCollection().primaryKeys()) ?? []

  const toggle = (p: Product) =>
    saved.includes(p.id)
      ? db.favourites.delete(p.id)
      : db.favourites.put({ id: p.id, title: p.title, price: p.price, location: p.area })

  function changeArea(area: string) {
    setMyArea(area)
    localStorage.setItem('area', area)
  }

  const sorters: Record<SortKey, (a: Product, b: Product) => number> = {
    nearest: (a, b) => kmBetween(myArea, a.area) - kmBetween(myArea, b.area),
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  }

  const shown = products
    .filter(p => (category === 'All' || p.category === category)
      && (maxKm === 0 || kmBetween(myArea, p.area) <= maxKm))
    .sort(sorters[sort])

  const tab = 'flex flex-col items-center gap-1 py-2 text-xs font-semibold'
  const select = 'min-w-0 truncate rounded-xl border border-slate-300 bg-white px-2 py-2 text-sm font-semibold md:px-3'

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <Navbar search={search} onSearch={setSearch} area={myArea} onAreaChange={changeArea} />

      <main className="mx-auto max-w-[1440px] px-4 lg:px-10">
        <section className="mt-4 flex flex-col items-start justify-between gap-4 rounded-3xl bg-teal-900 p-6 text-white md:flex-row md:items-center lg:p-10">
          <div>
            <h1 className="text-2xl font-extrabold md:text-4xl">Good things, close to home</h1>
            <p className="mt-2 text-teal-100">Buy and sell used items with people near you.</p>
          </div>
          <Link to="/new" className="shrink-0 rounded-xl bg-amber-300 px-6 py-3 font-bold text-teal-950 hover:bg-amber-200">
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
            <ProductCard key={p.id} product={p} saved={saved.includes(p.id)} onToggle={() => toggle(p)} />
          ))}
        </div>
        {shown.length === 0 && <p className="py-12 text-center text-slate-500">No items here yet. Try another search, category or distance.</p>}
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        ReSell, your local marketplace
      </footer>

      <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        <button className={tab} onClick={() => window.scrollTo(0, 0)}><HomeIcon size={20} />Home</button>
        <Link to="/new" className={`${tab} text-teal-800`}><Plus size={20} />Sell</Link>
        <Link to="/profile" className={tab}><User size={20} />Profile</Link>
      </nav>
    </div>
  )
}