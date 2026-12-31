import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { Search, Plus, MapPin, User, X } from 'lucide-react'
import LocationPicker, { type Place } from './LocationPicker'

interface NavbarProps {
  search: string
  onSearch: (value: string) => void
  place: Place
  onPlaceChange: (place: Place) => void
  guest?: boolean
}

export default function Navbar({ search, onSearch, place, onPlaceChange, guest = false }: NavbarProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState<Place>(place)

  function open() {
    setDraft({ name: '', latitude: null, longitude: null })
    dialog.current?.showModal()
  }

  // apply only once a place has coordinates (picked or GPS)
  function choose(next: Place) {
    setDraft(next)
    if (next.latitude == null) return
    onPlaceChange(next)
    dialog.current?.close()
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 lg:px-10">
        <Link to="/" aria-label="ReSell home" className="text-2xl font-extrabold tracking-tight text-teal-800">
          ReSell
        </Link>
        <button type="button" onClick={open} aria-label={`Your location: ${place.name}. Change`}
          className="flex items-center gap-1 py-2 text-sm font-semibold">
          <MapPin size={16} aria-hidden="true" />
          {place.name}
        </button>
        <label className="order-last flex w-full items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 focus-within:ring-2 focus-within:ring-teal-700 md:order-none md:w-auto md:flex-1">
          <Search size={18} aria-hidden="true" />
          <input type="search" value={search} onChange={e => onSearch(e.target.value)}
            placeholder="Search phones, furniture, books" aria-label="Search items"
            className="w-full bg-transparent outline-none" />
        </label>
        <div className="hidden items-center gap-3 md:flex">
          {guest ? (
            <>
              <Link to="/login" className="rounded-xl px-3 py-2.5 font-semibold hover:bg-slate-100">Log in</Link>
              <Link to="/signup" className="rounded-xl bg-teal-800 px-5 py-2.5 font-bold text-white hover:bg-teal-900">Sign up</Link>
            </>
          ) : (
            <>
              <Link to="/new" className="flex items-center gap-2 rounded-xl bg-teal-800 px-5 py-2.5 font-bold text-white hover:bg-teal-900">
                <Plus size={18} aria-hidden="true" /> Sell item
              </Link>
              <Link to="/profile" className="flex items-center gap-2 rounded-xl px-3 py-2.5 font-semibold hover:bg-slate-100">
                <User size={18} aria-hidden="true" /> Profile
              </Link>
            </>
          )}
        </div>
      </nav>

      <dialog ref={dialog} aria-label="Choose your location"
        className="m-auto w-[min(92vw,24rem)] rounded-2xl p-4 backdrop:bg-black/40">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">Your location</h2>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <LocationPicker value={draft} onChange={choose} />
      </dialog>
    </header>
  )
}