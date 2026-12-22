import { Smartphone, Armchair, BookOpen, Bike, Laptop, LayoutGrid } from 'lucide-react'
import type { Category, Product } from '../types'

export const categories: Category[] = [
  { name: 'All', icon: LayoutGrid, tint: 'bg-slate-100 text-slate-700' },
  { name: 'Phones', icon: Smartphone, tint: 'bg-sky-100 text-sky-700' },
  { name: 'Laptops', icon: Laptop, tint: 'bg-violet-100 text-violet-700' },
  { name: 'Furniture', icon: Armchair, tint: 'bg-amber-100 text-amber-700' },
  { name: 'Books', icon: BookOpen, tint: 'bg-rose-100 text-rose-700' },
  { name: 'Cycles', icon: Bike, tint: 'bg-emerald-100 text-emerald-700' },
]

// To use a real photo: put it in public/products/ and add image: '/products/name.jpg'
const item = (
  id: number, title: string, price: number, category: Product['category'],
  area: string, km: number, condition: Product['condition'],
): Product => ({ id, title, price, category, area, km, condition })

export const products: Product[] = [
  item(1, 'Redmi Note 12, 128 GB', 8500, 'Phones', 'Round North', 1.2, 'Like new'),
  item(2, 'Wooden study table', 1800, 'Furniture', 'Ollur', 5.4, 'Good'),
  item(3, 'Engineering maths book set', 450, 'Books', 'Ayyanthole', 3.1, 'Good'),
  item(4, 'Hero geared cycle', 3200, 'Cycles', 'Punkunnam', 2.6, 'Fair'),
  item(5, 'Dell Latitude i5 laptop', 18500, 'Laptops', 'East Fort', 1.8, 'Good'),
  item(6, 'Office chair with armrests', 2200, 'Furniture', 'Kuriachira', 3.9, 'Like new'),
  item(7, 'Samsung Galaxy M14', 7200, 'Phones', 'Viyyur', 4.5, 'Good'),
  item(8, 'Kids cycle, 16 inch', 1500, 'Cycles', 'Nellikunnu', 2.2, 'Good'),
]
