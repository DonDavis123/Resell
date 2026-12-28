import { useEffect, useRef, useState } from 'react'
import { LocateFixed } from 'lucide-react'
import { areas } from '../data/areas'

export type Place = { name: string; latitude: number | null; longitude: number | null }

type Result = {
  place_id: string; formatted: string; lat: number; lon: number
  result_type?: string; suburb?: string; village?: string; town?: string; city?: string; county?: string
}

const KEY = import.meta.env.VITE_GEOAPIFY_KEY
const API = 'https://api.geoapify.com/v1/geocode'

// just the town, e.g. "Chalakudy"; keeps the suburb name if a suburb was picked
const shortName = (r: Result) =>
  (r.result_type === 'suburb' ? r.suburb : undefined)
  || r.city || r.town || r.village || r.suburb || r.county || r.formatted

async function getResults(url: string, signal?: AbortSignal): Promise<Result[]> {
  const res = await fetch(`${url}&format=json&apiKey=${KEY}`, { signal })
  if (!res.ok) throw new Error('Location search failed')
  return (await res.json()).results
}

export default function LocationPicker({ value, onChange }: { value: Place; onChange: (place: Place) => void }) {
  const [results, setResults] = useState<Result[]>([])
  const [message, setMessage] = useState('')
  const timer = useRef<number>(undefined)
  const request = useRef<AbortController>(undefined)

  function cancelSearch() {
    clearTimeout(timer.current)
    request.current?.abort()
  }

  useEffect(() => cancelSearch, []) // stop when leaving the page

  function type(text: string) {
    cancelSearch()
    onChange({ name: text, latitude: null, longitude: null })
    setResults([])
    setMessage('')
    if (text.trim().length < 3) return
    if (!navigator.onLine) return setMessage('Offline: type the place name or use your location.')

    // wait until typing pauses, to save credits
    timer.current = window.setTimeout(async () => {
      request.current = new AbortController()
      try {
        setResults(await getResults(
          `${API}/autocomplete?text=${encodeURIComponent(text)}&filter=countrycode:in&bias=proximity:76.21,10.52`,
          request.current.signal,
        ))
      } catch (e) {
        if ((e as Error).name !== 'AbortError') setMessage('Could not search. You can still type the name.')
      }
    }, 400)
  }

  function pick(name: string, latitude: number, longitude: number) {
    cancelSearch()
    setResults([])
    setMessage('')
    onChange({ name, latitude, longitude })
  }

    // works without internet
  function chooseArea(name: string) {
    const [latitude, longitude] = areas[name as keyof typeof areas]
    pick(name, latitude, longitude)
  }

  function useMyLocation() {
    if (!('geolocation' in navigator)) return setMessage('Location is not supported on this device.')
    setMessage('Finding you...')
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        let name = 'Current location' // used when offline
        try {
          const [first] = await getResults(`${API}/reverse?lat=${coords.latitude}&lon=${coords.longitude}`)
          if (first) name = shortName(first)
        } catch { /* keep the default name */ }
        pick(name, coords.latitude, coords.longitude)

        const metres = Math.round(coords.accuracy)
        setMessage(metres > 500
          ? `Only accurate to about ${(metres / 1000).toFixed(1)} km. If this is wrong, type your area instead.`
          : `Accurate to about ${metres} m.`)
      },
      () => setMessage('Could not get your location. Type the place instead.'),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    )
  }

  return (
    <div>
      <input value={value.name} onChange={e => type(e.target.value)} required aria-label="Location"
        placeholder="Search town or area" autoComplete="off"
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2" />

      {results.length > 0 && (
        <ul className="mt-1 rounded-xl border border-slate-200 bg-white shadow">
          {results.map(r => (
            <li key={r.place_id}>
              <button type="button" onClick={() => pick(shortName(r), r.lat, r.lon)}
                className="w-full px-3 py-2 text-left text-sm hover:bg-slate-100">
                {r.formatted}
              </button>
            </li>
          ))}
        </ul>
      )}

      <button type="button" onClick={useMyLocation} className="mt-2 flex items-center gap-2 text-sm font-semibold text-teal-800">
        <LocateFixed size={16} /> Use my location
      </button>
      <p role="status" className="text-sm text-slate-500">{message}</p>
      <p className="text-xs text-slate-400">Powered by Geoapify · © OpenStreetMap contributors</p>

            <select value="" onChange={e => chooseArea(e.target.value)} aria-label="Common areas"
        className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2">
        <option value="" disabled>Or choose a common area</option>
        {Object.keys(areas).map(a => <option key={a}>{a}</option>)}
      </select>

      
    </div>
  )
}