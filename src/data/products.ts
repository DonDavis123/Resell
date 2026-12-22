import type { Product } from '../types'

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
  item(5, 'Dell Latitude i5 laptop', 18500, 'Electronics', 'East Fort', 1.8, 'Good'),
  item(6, 'Office chair with armrests', 2200, 'Furniture', 'Kuriachira', 3.9, 'Like new'),
  item(7, 'Samsung Galaxy M14', 7200, 'Phones', 'Viyyur', 4.5, 'Good'),
  item(8, 'Kids cycle, 16 inch', 1500, 'Cycles', 'Nellikunnu', 2.2, 'Good'),
  item(9, 'LG washing machine, 7 kg', 9500, 'Home Appliances', 'Ollur', 5.1, 'Good'),
  item(10, 'Leather backpack', 900, 'Fashion', 'East Fort', 1.6, 'Like new'),
  item(11, 'Acoustic guitar', 2800, 'Other', 'Ayyanthole', 3.3, 'Good'),
]
