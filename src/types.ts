import type { LucideIcon } from 'lucide-react'

export type CategoryName = 'All' | 'Phones' | 'Laptops' | 'Furniture' | 'Books' | 'Cycles'
export type SortKey = 'nearest' | 'low' | 'high'

export interface Category {
  name: CategoryName
  icon: LucideIcon
  tint: string
}

export interface Product {
  id: number
  title: string
  price: number
  category: Exclude<CategoryName, 'All'>
  area: string
  km: number
  condition: 'Like new' | 'Good' | 'Fair'
  image?: string
}
