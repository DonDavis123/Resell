import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase'

export default function SellerLink({ adId }: { adId: string }) {
  const [sellerId, setSellerId] = useState('')

  useEffect(() => {
    supabase.from('ads').select('seller_id').eq('id', adId).maybeSingle()
      .then(({ data }) => setSellerId(data?.seller_id ?? ''))
  }, [adId])

  if (!sellerId) return null
  return <Link to={`/sellers/${sellerId}`} className="block font-semibold text-teal-800 underline">View seller profile</Link>
}