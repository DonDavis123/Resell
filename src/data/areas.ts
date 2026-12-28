// [latitude, longitude], approximate town centres in Thrissur district
export const areas: Record<string, [number, number]> = {
  'Thrissur Town': [10.527, 76.214], // Swaraj Round / Town Center
  'Ollur': [10.480, 76.240],
  'Mannuthy': [10.533, 76.262],
  'Cherpu': [10.440, 76.210],
  'Puthukkad': [10.422, 76.270],
  'Irinjalakuda': [10.344, 76.211],
  'Chalakudy': [10.307, 76.332],
  'Koratty': [10.267, 76.350],
  'Mala': [10.245, 76.265],
  'Kodungallur': [10.225, 76.198],
  'Thriprayar': [10.415, 76.110],
  'Chavakkad': [10.583, 76.018],
  'Guruvayur': [10.595, 76.039], // Temple / Town Center
  'Kunnamkulam': [10.651, 76.071],
  'Wadakkanchery': [10.663, 76.250],
  'Chelakkara': [10.695, 76.345]
};


// straight-line distance in km; unknown areas go last
export function kmBetween(from: string, to: string) {
  const a = areas[from], b = areas[to]
  if (!a || !b) return Number.MAX_VALUE
  const rad = (d: number) => (d * Math.PI) / 180
  const h = Math.sin(rad(b[0] - a[0]) / 2) ** 2 +
    Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

export type Point = [number, number] // [latitude, longitude]

// saved coordinates first, otherwise look the name up (old ads)
export function pointOf(name: string, lat?: number | null, lng?: number | null): Point | undefined {
  if (lat != null && lng != null) return [lat, lng]
  return name in areas ? (areas as Record<string, Point>)[name] : undefined
}

export function distanceKm(a?: Point, b?: Point) {
  if (!a || !b) return Number.MAX_VALUE // unknown goes last
  const rad = (deg: number) => (deg * Math.PI) / 180
  const h = Math.sin(rad(b[0] - a[0]) / 2) ** 2
    + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h)) // 12742 = Earth's diameter in km
}