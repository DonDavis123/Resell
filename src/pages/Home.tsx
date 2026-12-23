import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Home as HomeIcon, Heart, Plus } from 'lucide-react'
import Navbar from '../components/Navbar'
import ProductCard from '../components/ProductCard'
import { useAds } from '../lib/useAds'
import { useCategories } from '../lib/useCategories'
import type { CategoryFilter, Product, SortKey } from '../types'

function loadSaved(): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem('saved') ?? '[]') as unknown[]
    return ids.filter((id): id is string => typeof id === 'string') // drops old sample IDs
  } catch {
    return []
  }
}

const sorters: Record<SortKey, (a: Product, b: Product) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
}

export default function Home() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [sort, setSort] = useState<SortKey>('newest')
  const [saved, setSaved] = useState(loadSaved)
  const [savedOnly, setSavedOnly] = useState(false)
  const categories = useCategories()
  const products = useAds()

  useEffect(() => {
    try { localStorage.setItem('saved', JSON.stringify(saved)) } catch { /* storage blocked */ }
  }, [saved])

  const toggle = (id: string) => setSaved(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])

  const shown = products
    .filter(p => (category === 'All' || p.category === category)
      && (!savedOnly || saved.includes(p.id))
      && p.title.toLowerCase().includes(search.toLowerCase()))
    .sort(sorters[sort])

  const tab = 'flex flex-col items-center gap-1 py-2 text-xs font-semibold'

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <Navbar search={search} onSearch={setSearch} savedCount={saved.length}
        savedOnly={savedOnly} onSaved={() => setSavedOnly(v => !v)} />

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

        <div className="mt-6 md:max-w-md">
          <label htmlFor="category" className="text-sm font-bold">Category</label>
          <select id="category" value={category} onChange={e => setCategory(e.target.value)}
            className="mt-1 w-full truncate rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-semibold">
            <option value="All">All categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="mb-4 mt-8 flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">{savedOnly ? 'Saved items' : 'Fresh near you'}</h2>
          <select value={sort} onChange={e => setSort(e.target.value as SortKey)} aria-label="Sort items"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold">
            <option value="newest">Newest first</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4 2xl:grid-cols-5">
          {shown.map(p => (
            <ProductCard key={p.id} product={p} saved={saved.includes(p.id)} onToggle={() => toggle(p.id)} />
          ))}
        </div>
        {shown.length === 0 && <p className="py-12 text-center text-slate-500">No items here yet. Try another search or category.</p>}
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        ReSell, your local marketplace
      </footer>

      <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        <button className={tab} onClick={() => { setSavedOnly(false); window.scrollTo(0, 0) }}><HomeIcon size={20} />Home</button>
        <Link to="/new" className={`${tab} text-teal-800`}><Plus size={20} />Sell</Link>
        <button className={tab} aria-pressed={savedOnly} onClick={() => setSavedOnly(true)}><Heart size={20} />Saved</button>
      </nav>
    </div>
  )
}