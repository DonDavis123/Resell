import { useRef } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import SyncStatus from '../pages/SyncStatus'

export default function PendingSync() {
  const count = useLiveQuery(async () => (await db.pendingAds.count()) + (await db.pendingEdits.count()))
  const dialog = useRef<HTMLDialogElement>(null)

  return (
    <>
      {!!count && (
        <button
          type="button"
          onClick={() => dialog.current?.showModal()}
          className="fixed bottom-24 right-4 z-40 rounded-full bg-amber-500 px-4 py-2 font-semibold text-black shadow"
        >
          Pending sync: {count}
        </button>
      )}

      <dialog ref={dialog} className="m-auto w-[90%] max-w-md rounded-xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-bold">Sync status</h2>
          <button type="button" onClick={() => dialog.current?.close()} className="p-2">Close</button>
        </div>
        <SyncStatus />
      </dialog>
    </>
  )
}