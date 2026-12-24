import { Heart } from 'lucide-react'

type Props = {
  saved: boolean
  onToggle: () => void
  label: string
  className?: string
}

export default function FavouriteButton({ saved, onToggle, label, className = '' }: Props) {
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={label}
      onClick={(e) => {
        e.preventDefault()   // don't follow the card link
        e.stopPropagation()
        onToggle()
      }}
      className={`z-10 rounded-full bg-white p-2 shadow ${className}`}
    >
      <Heart size={18} className={saved ? 'fill-rose-600 text-rose-600' : 'text-slate-600'} />
    </button>
  )
}