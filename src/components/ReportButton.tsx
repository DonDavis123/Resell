import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Flag } from 'lucide-react'
import { reportDb, saveReport } from '../lib/reports'
import { supabase } from '../lib/supabase'

const reasons = ['Spam', 'Fraud or scam', 'Prohibited item', 'Offensive content', 'Wrong information']
const field = 'w-full rounded-lg border border-slate-300 p-3'

export default function ReportButton({ adId }: { adId: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const waiting = useLiveQuery(() => reportDb.reports.where('adId').equals(adId).count(), [adId]) ?? 0

  // did I report this ad before?
  useEffect(() => {
    supabase.from('reports').select('id').eq('ad_id', adId).limit(1)
      .then(({ data }) => setSent(Boolean(data?.length)))
  }, [adId])

    const [canReport, setCanReport] = useState(false)

  // have I sent a message about this ad?
  useEffect(() => {
    async function check() {
      const { data: auth } = await supabase.auth.getSession()
      const userId = auth.session?.user.id
      if (!userId) return
      const key = `canReport:${userId}:${adId}`
      setCanReport(localStorage.getItem(key) === 'yes') // remembered for offline

      const { data, error } = await supabase.from('chats')
        .select('id, messages!inner(sender_id)')
        .eq('ad_id', adId)
        .eq('buyer_id', userId)
        .eq('messages.sender_id', userId)
        .limit(1)
      if (error) return
      setCanReport(data.length > 0)
      localStorage.setItem(key, data.length > 0 ? 'yes' : 'no')
    }
    check()
  }, [adId])

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const reason = String(data.get('reason'))
    const details = String(data.get('details')).trim()

    try {
      await saveReport(adId, details ? `${reason}: ${details}` : reason)
      setSent(true)
      dialog.current?.close()
    } catch {
      setError('Could not save the report. Please try again.')
    }
  }

  if (waiting > 0) return <p role="status" className="text-sm text-slate-500">Report saved. It will be sent when you're online.</p>
  if (sent) return <p role="status" className="text-sm text-slate-500">You reported this ad.</p>
    if (!canReport) return <p className="text-sm text-slate-500">Message the seller to be able to report this ad.</p>

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()}
        className="flex items-center gap-2 text-sm font-semibold text-red-700">
        <Flag size={16} aria-hidden="true" /> Report ad
      </button>

      <dialog ref={dialog} aria-label="Report this ad"
        className="m-auto w-[min(92vw,24rem)] rounded-2xl p-4 backdrop:bg-black/40">
        <form onSubmit={handleSubmit} className="space-y-3">
          <h2 className="font-bold">Report this ad</h2>

          <select name="reason" required defaultValue="" aria-label="Reason" className={field}>
            <option value="" disabled>Choose a reason</option>
            {reasons.map(r => <option key={r}>{r}</option>)}
          </select>

          <label className="block text-sm font-semibold">
            Details (optional)
            <textarea name="details" rows={4} maxLength={400} placeholder="What is wrong with this ad?"
              className={`${field} mt-1 font-normal`} />
          </label>

          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => dialog.current?.close()} className="rounded-lg px-4 py-2">Cancel</button>
            <button type="submit" className="rounded-lg bg-red-700 px-4 py-2 font-semibold text-white">Send report</button>
          </div>
        </form>
      </dialog>
    </>
  )
}