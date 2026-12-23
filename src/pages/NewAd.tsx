import { useState, type FormEvent } from 'react'
import ImageUploader from '../components/ImageUploader'
import { categories } from '../data/categories'

const field = 'mt-1 w-full rounded-lg border border-gray-300 p-3'

export default function NewAd() {
  const [photos, setPhotos] = useState<File[]>([])

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault() // stops the page from reloading
    const data = Object.fromEntries(new FormData(e.currentTarget))
    console.log({ ...data, price: Number(data.price), photos }) // saving comes later
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4 p-4">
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

      <label className="block">
        Location area
        <input name="location" required placeholder="e.g. Kakkanad" className={field} />
      </label>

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