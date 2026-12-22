import { Bike, BookOpen, Home, Laptop, Package, Shirt, Smartphone } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export const categories = [
  'Phones',
  'Electronics',
  'Home Appliances',
  'Furniture',
  'Books',
  'Cycles',
  'Fashion',
  'Other',
] as const

export type Category = (typeof categories)[number]

export const categoryInfo = {
  Phones: { description: 'Mobile phones and accessories', icon: Smartphone, tint: 'bg-blue-50 text-blue-700' },
  Electronics: { description: 'Computers and electronics', icon: Laptop, tint: 'bg-violet-50 text-violet-700' },
  'Home Appliances': { description: 'Appliances for your home', icon: Home, tint: 'bg-amber-50 text-amber-700' },
  Furniture: { description: 'Furniture and furnishings', icon: Home, tint: 'bg-orange-50 text-orange-700' },
  Books: { description: 'Books and study materials', icon: BookOpen, tint: 'bg-emerald-50 text-emerald-700' },
  Cycles: { description: 'Bicycles and cycling gear', icon: Bike, tint: 'bg-teal-50 text-teal-700' },
  Fashion: { description: 'Clothing and accessories', icon: Shirt, tint: 'bg-pink-50 text-pink-700' },
  Other: { description: 'Other items', icon: Package, tint: 'bg-slate-50 text-slate-700' },
} satisfies Record<Category, { description: string; icon: LucideIcon; tint: string }>