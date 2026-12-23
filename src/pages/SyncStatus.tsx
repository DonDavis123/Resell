import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'

export default function SyncStatus() {
  const ads = useLiveQuery(() => db.pendingAds.orderBy('createdAt').reverse().toArray())

  if (!ads) return <p>Loading...</p>
  if (ads.length === 0) return <p>Nothing is waiting to upload.</p>

  return (
    <ul className="space-y-3">
      {ads.map((ad) => (
        <li key={ad.id} className="flex items-center justify-between rounded-lg border border-gray-300 p-3">
          <div>
            <p className="font-semibold">{ad.title}</p>
            <p className="text-sm text-gray-600">₹{ad.price} · {ad.photos.length} photo(s) · Waiting</p>
          </div>
          <button
            type="button"
            aria-label={`Delete ${ad.title}`}
            onClick={() => confirm('Delete this unsent ad?') && db.pendingAds.delete(ad.id)}
            className="rounded p-2 text-red-600"
          >
            Delete
          </button>
        </li>
      ))}
    </ul>
  )
}