import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import ImageUploader from '../components/ImageUploader'
import LocationPicker, { type Place } from '../components/LocationPicker'
import { db } from '../db'
import { syncPendingAds } from '../lib/sync'
import { useCategories } from '../lib/useCategories'
import { compressImage } from '../utils/imageHelpers'
import { checkAd } from '../utils/validateAd'

const field = 'mt-1 w-full rounded-lg border border-gray-300 p-3'
const noPlace: Place = { name: '', latitude: null, longitude: null }

export default function NewAd() {
  const [photos, setPhotos] = useState<File[]>([])
  const [place, setPlace] = useState<Place>(noPlace)
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const categories = useCategories()

  // key is "default" when this is the first page opened (shortcut or share)
  function goBack() {
    if (location.key === 'default') navigate('/')
    else navigate(-1)
  }

  // pick up photos shared from the phone's gallery
  useEffect(() => {
    async function loadShared() {
      const cache = await caches.open('shared-photos')
      const saved = await cache.matchAll()
      if (saved.length === 0) return

      const files = await Promise.all(saved.map(async (res, i) => {
        const blob = await res.blob()
        return new File([blob], `shared-${i + 1}.jpg`, { type: blob.type })
      }))
      if (files.length > 5) alert('Only 5 photos are allowed. The first 5 were added.')
      setPhotos(await Promise.all(files.slice(0, 5).map((file) => compressImage(file))))
      await caches.delete('shared-photos')
    }
    loadShared()
  }, [])

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const problem = checkAd(data, place.name)
    if (problem) return alert(problem)

    const id = crypto.randomUUID() // stays the same if an upload is retried
    setSaving(true)

    // 1. save on the device first
    try {
      await db.pendingAds.add({
        id,
        title: String(data.get('title')).trim(),
        price: Number(data.get('price')),
        category: String(data.get('category')),
        location: place.name.trim(),
        latitude: place.latitude,
        longitude: place.longitude,
        description: String(data.get('description')).trim(),
        photos,
        createdAt: Date.now(),
      })
    } catch {
      setSaving(false)
      return alert('Could not save the ad. Please try again.')
    }

    // 2. upload now if possible
    if (navigator.onLine) await syncPendingAds().catch(console.error)

    // 3. gone from the queue means it uploaded
    const waiting = await db.pendingAds.get(id)
    if (waiting) {
      alert(waiting.error
        ? `Upload failed: ${waiting.error}. See Sync Status.`
        : 'Ad saved on this device. It will upload automatically.')
    }
    navigate(waiting ? '/' : `/ads/${id}`, { replace: true })
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4 p-4">
      <button type="button" onClick={goBack} className="text-teal-700">← Back</button>
      <h1 className="text-2xl font-bold">Sell an item</h1>

      <ImageUploader files={photos} onChange={setPhotos} />

      <label className="block">
        Title
        <input name="title" required maxLength={80} className={field} />
      </label>

      <label className="block">
        Price (₹)
        <input name="price" type="number" min="1" max={10000000} required className={field} />
      </label>

      <label className="block">
        Category
        <select name="category" required defaultValue="" className={field}>
          <option value="" disabled>Choose one</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>

      <div>
        <p className="mb-1">Location</p>
        <LocationPicker value={place} onChange={setPlace} />
      </div>

      <label className="block">
        Description
        <textarea name="description" rows={4} maxLength={1000} className={field} />
      </label>

      <button type="submit" disabled={saving}
        className="w-full rounded-lg bg-teal-700 p-3 font-semibold text-white disabled:opacity-50">
        {saving ? 'Posting...' : 'Post ad'}
      </button>
    </form>
  )
}