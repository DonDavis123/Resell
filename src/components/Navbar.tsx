import { Link } from 'react-router'
import { Search, Heart, Plus, MapPin } from 'lucide-react'
import AuthButton from './AuthButton'

interface NavbarProps {
  search: string
  onSearch: (value: string) => void
  savedCount: number
  savedOnly: boolean
  onSaved: () => void
}

export default function Navbar({ search, onSearch, savedCount, savedOnly, onSaved }: NavbarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 lg:px-10">
        <span className="text-2xl font-extrabold tracking-tight text-teal-800">ReSell</span>
        <span className="flex items-center gap-1 text-sm font-semibold">
          <MapPin size={16} aria-hidden="true" /> Thrissur
        </span>
        <label className="order-last flex w-full items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 focus-within:ring-2 focus-within:ring-teal-700 md:order-none md:w-auto md:flex-1">
          <Search size={18} aria-hidden="true" />
          <input type="search" value={search} onChange={e => onSearch(e.target.value)}
            placeholder="Search phones, furniture, books" aria-label="Search items"
            className="w-full bg-transparent outline-none" />
        </label>
        <div className="ml-auto md:ml-0">
          <AuthButton />
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <button onClick={onSaved} aria-pressed={savedOnly}
            className={`flex items-center gap-2 rounded-xl px-3 py-2.5 font-semibold ${savedOnly ? 'bg-teal-50 text-teal-800' : 'hover:bg-slate-100'}`}>
            <Heart size={18} aria-hidden="true" /> Saved ({savedCount})
          </button>
          <Link to="/new" className="flex items-center gap-2 rounded-xl bg-teal-800 px-5 py-2.5 font-bold text-white hover:bg-teal-900">
            <Plus size={18} aria-hidden="true" /> Sell item
          </Link>
        </div>
      </nav>
    </header>
  )
}