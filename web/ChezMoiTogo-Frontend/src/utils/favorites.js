import {
  getFavorites as apiGetFavorites,
  addFavorite as apiAddFavorite,
  removeFavorite as apiRemoveFavorite,
} from '../api'

// Map<listingId, favoriteId>
// Structure API confirmée : { id: favoriteId, listing_id: listingId, listing: {...} }
let favMap = new Map()
let favItems = []
let loaded = false

const listeners = new Set()
const notify = () => listeners.forEach(fn => fn())

const parse = (raw) => ({
  favoriteId: raw.id,
  listingId: raw.listing_id ?? raw.listing?.id,
  listing: raw.listing ?? raw,
})

export const onFavoritesChange = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export const getFavorites = async () => {
  const result = await apiGetFavorites()
  if (!Array.isArray(result) || result.length === 0) {
    favMap = new Map(); favItems = []; loaded = true; notify()
    return []
  }
  favMap = new Map(); favItems = []
  for (const raw of result) {
    const { favoriteId, listingId, listing } = parse(raw)
    if (!listingId) continue
    favMap.set(listingId, favoriteId)
    favItems.push(listing)
  }
  loaded = true; notify()
  return [...favItems]
}

export const addFavorite = async (listing) => {
  if (favMap.has(listing.id)) return
  const res = await apiAddFavorite(listing.id)
  if (res?.error) return
  // L'API retourne { id: favoriteId, listing_id: ..., listing: ... }
  const favoriteId = res?.id ?? res?.data?.id ?? null
  favMap.set(listing.id, favoriteId)
  favItems.push(listing)
  notify()
}

export const removeFavorite = async (listingId) => {
  try {
    const res = await apiRemoveFavorite(listingId)
    if (res?.error) return
  } catch {}
  favMap.delete(listingId)
  favItems = favItems.filter(l => l.id !== listingId)
  notify()
}

export const toggleFavorite = async (listing) => {
  if (favMap.has(listing.id)) {
    await removeFavorite(listing.id)
    return false
  }
  const res = await apiAddFavorite(listing.id)
  if (res?.error) return false
  const favoriteId = res?.id ?? res?.data?.id ?? null
  favMap.set(listing.id, favoriteId)
  favItems.push(listing)
  notify()
  return true
}

export const isFavorite = (id) => favMap.has(id)
