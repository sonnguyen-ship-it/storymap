/** Earth radius in km */
const R_KM = 6371

/**
 * Great-circle distance between two WGS84 points (degrees).
 * @returns {number} distance in kilometers
 */
export function haversineKm(lat1, lon1, lat2, lon2) {
  const φ1 = (lat1 * Math.PI) / 180
  const φ2 = (lat2 * Math.PI) / 180
  const Δφ = ((lat2 - lat1) * Math.PI) / 180
  const Δλ = ((lon2 - lon1) * Math.PI) / 180
  const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R_KM * c
}

/**
 * Other saved locations near `center`, sorted by distance.
 * @param {object} center — location row with id, latitude, longitude
 * @param {object[]} candidates — deduped location rows
 * @param {{ maxRadiusKm?: number, limit?: number, minSeparationKm?: number }} [opts]
 * @returns {{ loc: object, distanceKm: number }[]}
 */
export function getNearbyOtherLocations(center, candidates, opts = {}) {
  const maxRadiusKm = opts.maxRadiusKm ?? 1
  const limit = opts.limit ?? 8
  const minSeparationKm = opts.minSeparationKm ?? 0.08

  const lat = Number(center?.latitude)
  const lon = Number(center?.longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return []

  const out = []
  for (const c of candidates) {
    if (!c || c.id === center.id) continue
    const clat = Number(c.latitude)
    const clon = Number(c.longitude)
    if (!Number.isFinite(clat) || !Number.isFinite(clon)) continue
    const d = haversineKm(lat, lon, clat, clon)
    if (d < minSeparationKm || d > maxRadiusKm) continue
    out.push({ loc: c, distanceKm: d })
  }
  out.sort((a, b) => a.distanceKm - b.distanceKm)
  return out.slice(0, limit)
}
