import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import ImageUploader from '../components/ImageUploader'
import LocationPicker, { type Place } from '../components/LocationPicker'
import { categories } from '../data/categories'
import { db } from '../db'
import { syncPendingAds } from '../lib/sync'
import { compressImage } from '../utils/imageHelpers'

const field = 'mt-1 w-full rounded-lg border border-gray-300 p-3'
const noPlace: Place = { name: '', latitude: null, longitude: null }

export default function NewAd() {
  const [photos, setPhotos] = useState<File[]>([])
  const [place, setPlace] = useState<Place>(noPlace)
  const navigate = useNavigate()
  const location = useLocation()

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
      setPhotos(await Promise.all(files.map((file) => compressImage(file))))
      await caches.delete('shared-photos')
    }
    loadShared()
  }, [])

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)

    try {
      await db.pendingAds.add({
        id: crypto.randomUUID(), // stays the same if an upload is retried
        title: String(data.get('title')),
        price: Number(data.get('price')),
        category: String(data.get('category')),
        location: place.name.trim(),
        latitude: place.latitude,
        longitude: place.longitude,
        description: String(data.get('description')),
        photos,
        createdAt: Date.now(),
      })
      form.reset()
      setPhotos([])
      setPlace(noPlace)
      syncPendingAds()
      alert('Ad saved on this device')
    } catch {
      alert('Could not save the ad. Please try again.')
    }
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
        <input name="price" type="number" min="1" required className={field} />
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
        <textarea name="description" rows={4} className={field} />
      </label>

      <button type="submit" className="w-full rounded-lg bg-teal-700 p-3 font-semibold text-white">
        Post ad
      </button>
    </form>
  )
}