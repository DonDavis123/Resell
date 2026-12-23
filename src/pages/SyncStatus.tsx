import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'

export default function SyncStatus() {
  const ads = useLiveQuery(() => db.pendingAds.orderBy('createdAt').reverse().toArray())
  const edits = useLiveQuery(() => db.pendingEdits.count())

  if (!ads) return <p>Loading...</p>
  if (ads.length === 0) return <p>{edits ? `${edits} edit(s) waiting to sync` : 'Nothing is waiting to upload.'}</p>

  return (
    <ul className="space-y-3">
      {ads.map((ad) => (
        <li key={ad.id} className="flex items-center justify-between rounded-lg border border-gray-300 p-3">
          <div className="flex-1">
            <p className="font-semibold">{ad.title}</p>
            <p className="text-sm text-gray-600">
              ₹{ad.price} ·{' '}
              {ad.uploaded === undefined ? 'Waiting' : `Uploaded ${ad.uploaded} of ${ad.photos.length} photos`}
            </p>
            {ad.uploaded !== undefined && (
              <progress aria-label="Upload progress" value={ad.uploaded} max={ad.photos.length || 1} className="w-full" />
            )}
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