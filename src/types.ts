import type { Category } from './data/categories'

export type CategoryFilter = 'All' | Category
export type SortKey = 'nearest' | 'low' | 'high'

export interface Product {
  id: number
  title: string
  price: number
  category: Category
  area: string
  km: number
  condition: 'Like new' | 'Good' | 'Fair'
  image?: string
}
