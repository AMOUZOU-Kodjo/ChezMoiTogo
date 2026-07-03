// Gestion des favoris


/**
 * Services liés aux favoris des utilisateurs
 */
import { API_BASE, normalizeData, getToken } from './utils';

// export const getFavorites = async () => {
//   const token = getToken();
//   if (!token) return [];
//   const res = await fetch(`${API_BASE}/favorites?session_token=${encodeURIComponent(token)}`);
//   if (!res.ok) return [];
//   const data = await res.json();
//   return normalizeData(data);
// };

// export const addFavorite = async (listingId) => {
//   const token = getToken();
//   if (!token) return { error: 'non_connecte' };
  
//   const params = new URLSearchParams({ session_token: token, listing_id: listingId });
//   const res = await fetch(`${API_BASE}/favorites`, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
//     body: params,
//   });
//   if (!res.ok) return { error: `HTTP ${res.status}` };
//   return res.json();
// };

// export const removeFavorite = async (listingId) => {
//   const token = getToken();
//   if (!token) return { error: 'non_connecte' };
  
//   const params = new URLSearchParams({ session_token: token });
//   const res = await fetch(`${API_BASE}/favorites/${listingId}`, {
//     method: 'DELETE',
//     headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
//     body: params,
//   });
//   if (!res.ok) return { error: `HTTP ${res.status}` };
//   return res.json();
// };


// Fetch the user's favorite listings from the API

export const getFavorites = async () => {
  const token = getToken()
  if (!token) return []
  const res = await fetch(`${API_BASE}/favorites?session_token=${encodeURIComponent(token)}`)
  if (!res.ok) return []
  const data = await res.json()
  return normalizeData(data)
}


// Add a listing to the user's favorites
export const addFavorite = async (listingId) => {
  const token = getToken()
  if (!token) return { error: 'non_connecte' }
  const params = new URLSearchParams({ session_token: token, listing_id: listingId })
  const res = await fetch(`${API_BASE}/favorites?session_token=${encodeURIComponent(token)}&listing_id=${encodeURIComponent(listingId)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
  })
  if (!res.ok) return { error: `HTTP ${res.status}` }
  return res.json()
}


// Remove a listing from the user's favorites
export const removeFavorite = async (listingId) => {
  const token = getToken()
  if (!token) return { error: 'non_connecte' }
  const params = new URLSearchParams({ session_token: token })
  const res = await fetch(`${API_BASE}/favorites/${listingId}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
  })
  if (!res.ok) return { error: `HTTP ${res.status}` }
  return res.json()
}
