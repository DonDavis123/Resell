export type CategoryFilter = string
export type SortKey = 'nearest' | 'newest'

export interface Product {
  id: string
  title: string
  price: number
  category: string
  area: string
  createdAt: string
  image?: string
  latitude?: number | null
  longitude?: number | null
}