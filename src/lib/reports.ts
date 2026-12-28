import Dexie, { type EntityTable } from 'dexie'
import { supabase } from './supabase'

type PendingReport = { id: string; adId: string; userId: string; reason: string }

export const reportDb = new Dexie('resell-reports') as Dexie & { reports: EntityTable<PendingReport, 'id'> }
reportDb.version(1).stores({ reports: 'id, adId' })

let running = false

export async function syncReports() {
  if (running || !navigator.onLine) return
  running = true
  try {
    const { data } = await supabase.auth.getSession()
    const userId = data.session?.user.id
    const waiting = (await reportDb.reports.toArray()).filter(r => r.userId === userId)

    for (const r of waiting) {
      const { error } = await supabase.from('reports')
        .insert({ ad_id: r.adId, reporter_id: r.userId, reason: r.reason })
      // these codes mean retrying won't help: already reported, ad deleted, not allowed
      if (!error || ['23505', '23503', '42501'].includes(error.code)) await reportDb.reports.delete(r.id)
    }
  } finally {
    running = false
  }
}

// save on the device first, then try to send
export async function saveReport(adId: string, reason: string) {
  const { data } = await supabase.auth.getSession()
  const userId = data.session?.user.id
  if (!userId) throw new Error('Not logged in')
  await reportDb.reports.put({ id: `${userId}:${adId}`, adId, userId, reason })
  void syncReports()
}

// send waiting reports when back online or when the app starts
window.addEventListener('online', () => void syncReports())
supabase.auth.onAuthStateChange(() => { setTimeout(syncReports, 0) })