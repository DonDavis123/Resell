import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import AddCategory from '../components/AddCategory'
import { supabase } from '../lib/supabase'

type Report = {
  id: string; reason: string; created_at: string; ad_id: string
  ads: { title: string; seller_id: string } | null
}

async function load() {
  const { data: auth } = await supabase.auth.getSession()
  if (auth.session?.user.app_metadata.role !== 'admin') return { error: 'Admins only.' }

  const [reports, banned, removed] = await Promise.all([
    supabase.from('reports').select('id, reason, created_at, ad_id, ads(title, seller_id)')
      .order('created_at', { ascending: false }),
    supabase.from('banned_users').select('user_id'),
    supabase.from('removed_ads').select('ad_id'),
  ])
  if (reports.error || banned.error || removed.error) return { error: 'Could not load reports. Check your connection.' }

  const rows = reports.data as unknown as Report[]
  const sellerIds = [...new Set(rows.flatMap(r => r.ads ? [r.ads.seller_id] : []))]
  const profiles = await supabase.from('profiles').select('id, full_name').in('id', sellerIds)

  return {
    rows,
    names: new Map(profiles.data?.map(p => [p.id, p.full_name])),
    banned: new Set(banned.data.map(b => b.user_id)),
    removed: new Set(removed.data.map(r => r.ad_id)),
  }
}

const button = 'rounded-lg border px-3 py-2 text-sm font-semibold'

export default function AdminReports() {
  const [data, setData] = useState<Awaited<ReturnType<typeof load>>>()
  const [version, setVersion] = useState(0) // change it to reload

  useEffect(() => {
    load().then(setData)
  }, [version])

  async function run(action: PromiseLike<{ error: { message: string } | null }>) {
    const { error } = await action
    if (error) alert(error.message)
    setVersion(v => v + 1)
  }

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4">
      <Link to="/profile" className="text-teal-700">← Back</Link>
      <h1 className="text-2xl font-bold">Admin</h1>

      {!data && <p>Loading...</p>}
      {data?.error && <p role="alert">{data.error}</p>}

      {data?.rows && <AddCategory />}
      {data?.rows && <h2 className="text-xl font-bold">Reported ads</h2>}
      {data?.rows?.length === 0 && <p>No reports.</p>}

      {data?.rows?.map(r => {
        const seller = r.ads?.seller_id
        const count = data.rows.filter(x => x.ads?.seller_id === seller).length
        const isRemoved = data.removed.has(r.ad_id)
        const isBanned = Boolean(seller && data.banned.has(seller))

        return (
          <article key={r.id} className="space-y-2 rounded-xl border border-slate-200 p-4">
            <Link to={`/ads/${r.ad_id}`} className="font-bold underline">{r.ads?.title ?? 'Unavailable ad'}</Link>
            <p>{r.reason}</p>
            <p className="text-sm text-slate-500">
              Seller: {(seller && data.names.get(seller)) || 'Unknown'} · {count} report(s)
              {isRemoved && ' · Ad removed'}{isBanned && ' · Seller blocked'}
            </p>

            <div className="flex flex-wrap gap-2">
              <button className={button} onClick={() => run(isRemoved
                ? supabase.from('removed_ads').delete().eq('ad_id', r.ad_id)
                : supabase.from('removed_ads').insert({ ad_id: r.ad_id }))}>
                {isRemoved ? 'Restore ad' : 'Remove ad'}
              </button>

              {seller && (
                <button className={`${button} text-red-700`} onClick={() => {
                  if (!isBanned && !confirm('Block this seller? All their ads will be hidden.')) return
                  run(isBanned
                    ? supabase.from('banned_users').delete().eq('user_id', seller)
                    : supabase.from('banned_users').insert({ user_id: seller }))
                }}>
                  {isBanned ? 'Unblock seller' : 'Block seller'}
                </button>
              )}

              <button className={button} onClick={() => run(supabase.from('reports').delete().eq('id', r.id))}>
                Dismiss report
              </button>
            </div>
          </article>
        )
      })}
    </main>
  )
}