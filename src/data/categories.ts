import { Smartphone, Tv, WashingMachine, Armchair, BookOpen, Bike, Shirt, Package, type LucideIcon } from 'lucide-react'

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

export type Category = (typeof categories)[number] // only these names are allowed

export const categoryInfo: Record<Category, { description: string; icon: LucideIcon; tint: string }> = {
  Phones: { description: 'Mobiles and phone accessories', icon: Smartphone, tint: 'bg-sky-100 text-sky-700' },
  Electronics: { description: 'Laptops, TVs, cameras, speakers', icon: Tv, tint: 'bg-violet-100 text-violet-700' },
  'Home Appliances': { description: 'Fridges, washing machines, mixers', icon: WashingMachine, tint: 'bg-cyan-100 text-cyan-700' },
  Furniture: { description: 'Beds, tables, chairs, sofas', icon: Armchair, tint: 'bg-amber-100 text-amber-700' },
  Books: { description: 'Textbooks, novels, exam guides', icon: BookOpen, tint: 'bg-rose-100 text-rose-700' },
  Cycles: { description: 'Bicycles and accessories', icon: Bike, tint: 'bg-emerald-100 text-emerald-700' },
  Fashion: { description: 'Clothes, shoes, bags, watches', icon: Shirt, tint: 'bg-pink-100 text-pink-700' },
  Other: { description: 'Anything that doesn’t fit', icon: Package, tint: 'bg-slate-100 text-slate-700' },
}
