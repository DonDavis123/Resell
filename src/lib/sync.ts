import { supabase } from './supabase'
import { db, type PendingAd } from '../db'

const BUCKET = 'product-images'
let running = false // stops two uploads running at once

async function uploadAd(ad: PendingAd, userId: string) {
  const category = await supabase.from('categories').select('id').eq('name', ad.category).single()
  if (category.error) throw category.error

  const { error } = await supabase.from('ads').insert({
    id: ad.id, seller_id: userId, category_id: category.data.id,
    title: ad.title, description: ad.description, price: ad.price, location: ad.location,
  })
  if (error && error.code !== '23505') throw error // 23505 = already uploaded

  await db.pendingAds.update(ad.id, { uploaded: 0 })

  for (const [i, photo] of ad.photos.entries()) {
    const path = `${userId}/${ad.id}/${i}.jpg`
    const upload = await supabase.storage.from(BUCKET).upload(path, photo)
    if (upload.error && !upload.error.message.includes('already exists')) throw upload.error

    const url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
    const found = await supabase.from('ad_images').select('id').eq('image_url', url)
    if (found.error) throw found.error
    if (found.data.length === 0) {
      const saved = await supabase.from('ad_images').insert({ ad_id: ad.id, image_url: url })
      if (saved.error) throw saved.error
    }
    
    await db.pendingAds.update(ad.id, { uploaded: i + 1 })
  }
}

export async function syncPendingAds() {
  if (running || !navigator.onLine) return
  running = true
  try {
    const { data } = await supabase.auth.getSession()
    const userId = data.session?.user.id
    if (!userId) return // must be logged in

    for (const ad of await db.pendingAds.toArray()) {
      try {
        await uploadAd(ad, userId)
        await db.pendingAds.delete(ad.id) // only after everything uploaded
      } catch (error) {
        console.error('Upload failed:', ad.title, error)
        await db.pendingAds.update(ad.id, { uploaded: undefined }) // back to "Waiting"
      }
    }
  } finally {
    running = false
  }
}