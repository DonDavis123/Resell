import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { supabase } from '../lib/supabase'
import AdChats from '../components/AdChats'
import ReportButton from '../components/ReportButton'
import SellerLink from '../components/SellerLink'

type Details = {
  seller_id: string
  title: string
  price: number
  description: string | null
  location: string | null
  status: string
  created_at: string
  categories: { name: string } | null
  ad_images: { image_url: string }[]
}

const card = 'rounded-2xl border border-slate-200 bg-white p-4'

export default function ProductDetails() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { key } = useLocation()
  const [ad, setAd] = useState<Details>()
  const [userId, setUserId] = useState<string>()
  const [photo, setPhoto] = useState(0)
  const [message, setMessage] = useState('Loading...')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user.id))
    supabase.from('ads')
      .select('seller_id, title, price, description, location, status, created_at, categories(name), ad_images(image_url)')
      .eq('id', id)
      .single()
      .then(({ data, error }) => {
        if (error) return setMessage('Could not load this ad. Check your connection.')
        setAd(data as unknown as Details)
      })
  }, [id])

  async function startChat() {
    if (!ad) return
    if (!userId) return navigate('/login') // guests must log in first

    let { data, error } = await supabase.from('chats').select('id')
      .eq('ad_id', id).eq('buyer_id', userId).limit(1).maybeSingle()

    if (!data && !error) {
      ({ data, error } = await supabase.from('chats')
        .insert({ ad_id: id, buyer_id: userId, seller_id: ad.seller_id })
        .select('id').single())
    }
    if (error || !data) return alert('Could not open the chat. Check your connection.')
    navigate(`/chat/${data.id}`)
  }

  const images = [...(ad?.ad_images ?? [])].sort((a, b) => a.image_url.localeCompare(b.image_url))
  const isMine = ad?.seller_id === userId

  return (
    <main className="mx-auto max-w-5xl p-4">
      <button type="button" onClick={() => (key === 'default' ? navigate('/') : navigate(-1))} className="mb-4 text-teal-700">
        ← Back
      </button>

      {!ad ? <p>{message}</p> : (
        <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
          <section aria-label="Photos" className="space-y-2">
            {images.length ? (
              <img src={images[photo]?.image_url} alt={`${ad.title}, photo ${photo + 1}`}
                className="aspect-[4/3] w-full rounded-2xl bg-slate-100 object-contain" />
            ) : (
              <div className="grid aspect-[4/3] place-items-center rounded-2xl bg-slate-100 text-slate-500">No photos</div>
            )}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto p-1">
                {images.map((img, i) => (
                  <button key={img.image_url} type="button" onClick={() => setPhoto(i)}
                    aria-label={`Show photo ${i + 1}`} aria-pressed={i === photo}
                    className={`shrink-0 rounded-lg border-2 ${i === photo ? 'border-teal-700' : 'border-transparent'}`}>
                    <img src={img.image_url} alt="" className="h-16 w-16 rounded-md object-cover" />
                  </button>
                ))}
              </div>
            )}
          </section>

          <div className="space-y-4">
            <section className={card}>
              <p className="text-3xl font-extrabold">₹{Number(ad.price).toLocaleString('en-IN')}</p>
              <h1 className="mt-1 text-xl font-bold">{ad.title}</h1>
              {ad.status === 'sold' && <p className="mt-1 font-semibold text-red-600">Sold</p>}
            </section>

            <section className={card}>
              <h2 className="mb-2 font-bold">Details</h2>
              <dl className="grid grid-cols-2 gap-y-2 text-sm">
                <dt className="text-slate-500">Category</dt><dd>{ad.categories?.name ?? 'Other'}</dd>
                <dt className="text-slate-500">Location</dt><dd>{ad.location}</dd>
                <dt className="text-slate-500">Posted</dt><dd>{new Date(ad.created_at).toLocaleDateString('en-IN')}</dd>
              </dl>
            </section>

            <section className={card}>
              <h2 className="mb-2 font-bold">Description</h2>
              <p className="whitespace-pre-line text-sm">{ad.description || 'No description.'}</p>
            </section>

            <SellerLink adId={id} />

            {isMine && <AdChats adId={id} />}

            {isMine ? (
              <Link to={`/my-ads/${id}/edit`} className="block rounded-xl bg-teal-800 p-3 text-center font-bold text-white">
                Edit your ad
              </Link>
            ) : (
              <button type="button" onClick={startChat} className="w-full rounded-xl bg-teal-800 p-3 font-bold text-white">
                Chat with seller
              </button>
            )}

            {userId && <ReportButton adId={id} />}
          </div>
        </div>
      )}
    </main>
  )
}