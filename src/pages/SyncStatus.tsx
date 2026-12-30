import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import { syncPendingAds } from '../lib/sync'

export default function SyncStatus() {
  const ads = useLiveQuery(() => db.pendingAds.orderBy('createdAt').toArray()) ?? []
  const edits = useLiveQuery(() => db.pendingEdits.count()) ?? 0

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold">Sync status</h2>

      {ads.length === 0 && edits === 0 && <p>Everything is uploaded.</p>}
      {edits > 0 && <p>{edits} edit(s) waiting to upload.</p>}

      <ul className="space-y-2">
        {ads.map(ad => (
          <li key={ad.id} className="space-y-1 rounded-lg border border-slate-200 p-3">
            <p className="font-semibold">{ad.title}</p>

            {ad.uploaded === undefined ? (
              <p className="text-sm text-slate-500">Waiting</p>
            ) : (
              <>
                <progress value={ad.uploaded} max={ad.photos.length || 1}
                  aria-label={`Upload progress for ${ad.title}`} className="w-full" />
                <p className="text-sm text-slate-500">Uploading {ad.uploaded} of {ad.photos.length} photos</p>
              </>
            )}

            {ad.error && <p role="alert" className="text-sm text-red-700">Failed: {ad.error}</p>}

            <button type="button" className="text-sm font-semibold text-red-700"
              onClick={() => confirm(`Delete "${ad.title}" from the queue?`) && db.pendingAds.delete(ad.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>

      {(ads.length > 0 || edits > 0) && (
        <button type="button" onClick={() => syncPendingAds()}
          className="w-full rounded-lg border border-teal-700 p-2 font-semibold text-teal-800">
          Try again
        </button>
      )}
    </div>
  )
}