// returns a message if something is wrong, or '' if all is fine
export function checkAd(data: FormData, location: string) {
  const title = String(data.get('title')).trim()
  const price = Number(data.get('price'))
  const description = String(data.get('description')).trim()

  if (title.length < 3) return 'Title must have at least 3 characters.'
  if (!(price >= 1 && price <= 10_000_000)) return 'Price must be between ₹1 and ₹1,00,00,000.'
  if (location.trim().length < 3) return 'Choose or type a location.'
  if (description.length > 1000) return 'Description can be at most 1000 characters.'
  return ''
}