export type CategoryFilter = string
export type SortKey = 'newest' | 'low' | 'high'

export interface Product {
  id: string
  title: string
  price: number
  category: string
  area: string
  createdAt: string
  image?: string
}