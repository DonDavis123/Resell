import { Link } from 'react-router'
import { useFavourites } from '../lib/useFavourites'

export default function Favourites() {
  // saved on this device first, so the list also works offline
  const { items, toggle } = useFavourites()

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
              {ad.waiting && <p className="text-sm text-amber-700">Waiting to sync</p>}
            </Link>
            <button type="button" onClick={() => toggle(ad)}
              aria-label={`Remove ${ad.title} from favourites`} className="p-2 text-2xl text-red-600">♥</button>
          </li>
        ))}
      </ul>
    </main>
  )
}