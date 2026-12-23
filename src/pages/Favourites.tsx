import { Link } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import FavouriteButton from '../components/FavouriteButton'

export default function Favourites() {
  const items = useLiveQuery(() => db.favourites.toArray())

  return (
    <main className="mx-auto max-w-md p-4">
            <Link to="/profile" className="text-teal-700">← Back</Link>
      <h1 className="mb-4 mt-2 text-2xl font-bold">Favourites</h1>
      {items?.length === 0 && <p>No favourites yet.</p>}
      <ul className="space-y-3">
        {items?.map((ad) => (
          <li key={ad.id} className="flex items-center justify-between rounded-lg border border-gray-300 p-3">
            <div>
              <p className="font-semibold">{ad.title}</p>
              <p>₹{ad.price} · {ad.location}</p>
            </div>
            <FavouriteButton ad={ad} />
          </li>
        ))}
      </ul>
    </main>
  )
}