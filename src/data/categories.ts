import { Bike, BookOpen, Home, Laptop, Package, Shirt, Smartphone } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export const categories = [
  'Phones', 'Electronics', 'Home Appliances', 'Furniture',
  'Books', 'Cycles', 'Fashion', 'Other',
] as const

export type Category = (typeof categories)[number]

export const categoryInfo = {
  Phones: { icon: Smartphone, tint: 'bg-blue-50 text-blue-700' },
  Electronics: { icon: Laptop, tint: 'bg-violet-50 text-violet-700' },
  'Home Appliances': { icon: Home, tint: 'bg-amber-50 text-amber-700' },
  Furniture: { icon: Home, tint: 'bg-orange-50 text-orange-700' },
  Books: { icon: BookOpen, tint: 'bg-emerald-50 text-emerald-700' },
  Cycles: { icon: Bike, tint: 'bg-teal-50 text-teal-700' },
  Fashion: { icon: Shirt, tint: 'bg-pink-50 text-pink-700' },
  Other: { icon: Package, tint: 'bg-slate-50 text-slate-700' },
} satisfies Record<Category, { icon: LucideIcon; tint: string }>