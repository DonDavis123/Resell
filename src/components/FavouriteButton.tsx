import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Favourite } from '../db'

export default function FavouriteButton({ ad }: { ad: Favourite }) {
  const saved = useLiveQuery(async () => !!(await db.favourites.get(ad.id)), [ad.id])

  return (
    <button
      type="button"
      aria-pressed={!!saved}
      aria-label={`Favourite ${ad.title}`}
      onClick={() => (saved ? db.favourites.delete(ad.id) : db.favourites.put(ad))}
      className="p-2 text-2xl text-red-600"
    >
      {saved ? '♥' : '♡'}
    </button>
  )
}