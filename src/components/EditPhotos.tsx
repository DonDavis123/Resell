import { useEffect, useMemo, useState, type ChangeEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { photoDb, savePhotos, syncPhotos, type Photo } from '../lib/photoEdits'
import { supabase } from '../lib/supabase'
import { compressImage } from '../utils/imageHelpers'

const pickStyle = 'flex-1 cursor-pointer rounded-lg border border-slate-300 p-3 text-center text-sm font-semibold focus-within:ring-2 focus-within:ring-teal-700'

export default function EditPhotos({ adId }: { adId: string }) {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [removed, setRemoved] = useState<Photo[]>([])
  const [added, setAdded] = useState<File[]>([])
  const [message, setMessage] = useState('')
  const pending = useLiveQuery(() => photoDb.edits.get(adId), [adId])
  const waiting = Boolean(pending)

  // reload after a queued change has been sent
  useEffect(() => {
    supabase.from('ad_images').select('id, image_url').eq('ad_id', adId)
      .then(({ data, error }) => {
        if (error) setMessage(`Could not load photos: ${error.message}`)
        else setPhotos(data)
      })
  }, [adId, waiting])

  const previews = useMemo(() => added.map(f => URL.createObjectURL(f)), [added])
  useEffect(() => () => previews.forEach(url => URL.revokeObjectURL(url)), [previews])

  const kept = photos.filter(p => !removed.some(r => r.id === p.id))
  const total = kept.length + added.length

  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const input = e.target
    const chosen = Array.from(input.files ?? [])
    const space = 5 - total
    if (chosen.length > space) {
      alert(`Only 5 photos are allowed. You can add ${space} more, so only the first ${space} will be added.`)
    }
    const files = chosen.slice(0, space)
    input.value = '' // lets the same photo be picked again
    try {
      const small = await Promise.all(files.map(f => compressImage(f)))
      setAdded(current => [...current, ...small])
    } catch {
      setMessage('Could not read that photo.')
    }
  }

  async function save() {
    try {
      await savePhotos(adId, added, removed)
      setAdded([])
      setRemoved([])
      setMessage('')
    } catch {
      setMessage('Could not save the photos. Please try again.')
    }
  }

  if (pending) return (
    <section className="mx-auto max-w-md space-y-2 p-4 text-sm">
      <p role="status">Photo changes are waiting to upload.</p>
      {pending.error && <p role="alert" className="text-red-700">Last error: {pending.error}</p>}
      <div className="flex gap-4 font-semibold">
        <button type="button" onClick={() => syncPhotos()} className="text-teal-800">Try again</button>
        <button type="button" onClick={() => photoDb.edits.delete(adId)} className="text-red-700">Discard changes</button>
      </div>
    </section>
  )

  return (
    <section className="mx-auto max-w-md space-y-3 p-4">
      <h2 className="font-bold">Photos ({total}/5)</h2>

      <div className="grid grid-cols-3 gap-2">
        {kept.map((p, i) => (
          <div key={p.id}>
            <img src={p.image_url} alt={`Photo ${i + 1}`} className="aspect-square w-full rounded-lg object-cover" />
            <button type="button" onClick={() => setRemoved([...removed, p])}
              aria-label={`Remove photo ${i + 1}`} className="text-sm font-semibold text-red-700">Remove</button>
          </div>
        ))}
        {previews.map((url, i) => (
          <div key={url}>
            <img src={url} alt={`New photo ${i + 1}`} className="aspect-square w-full rounded-lg border-2 border-teal-700 object-cover" />
            <button type="button" onClick={() => setAdded(added.filter((_, n) => n !== i))}
              aria-label={`Remove new photo ${i + 1}`} className="text-sm font-semibold text-red-700">Remove</button>
          </div>
        ))}
      </div>

      {total < 5 && (
        <div className="flex gap-2">
          <label className={pickStyle}>
            Take photo
            <input type="file" accept="image/*" capture="environment" onChange={pick} className="sr-only" />
          </label>
          <label className={pickStyle}>
            From gallery
            <input type="file" accept="image/*" multiple onChange={pick} className="sr-only" />
          </label>
        </div>
      )}

      {message && <p role="alert" className="text-sm text-red-700">{message}</p>}

      <button type="button" onClick={save} disabled={added.length === 0 && removed.length === 0}
        className="w-full rounded-lg border border-teal-700 p-3 font-semibold text-teal-800 disabled:opacity-50">
        Save photos
      </button>
    </section>
  )
}