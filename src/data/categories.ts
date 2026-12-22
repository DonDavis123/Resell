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