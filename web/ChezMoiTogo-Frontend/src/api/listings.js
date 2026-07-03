//Gestion des annonces (CRUD, recherche)


/**
 * Services liés aux annonces (Listings)
 */
import { API_BASE, normalizeData, getToken, apiFetch } from './utils';

export const getListings = async (params = {}) => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v) qs.append(k, v); });
  const url = `${API_BASE}/listings${qs.toString() ? '?' + qs : ''}`;
  
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();
    return normalizeData(data);
  } catch {
    return [];
  }
};

export const getListing = async (id) => {
  try {
    const res = await fetch(`${API_BASE}/listings/${id}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data || json;
  } catch {
    return null;
  }
};

export const createListing = async (formData) => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  
  try {
    const controller = new AbortController();
    // Délai plus long pour l'upload d'images (30s)
    const timeout = setTimeout(() => controller.abort(), 30000);
    const res = await fetch(`${API_BASE}/listings`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
      signal: controller.signal,
    });
    clearTimeout(timeout);
    
    const json = await res.json();
    if (!res.ok) return json;
    return json;
  } catch {
    return { error: 'network' };
  }
};

export const getMyListings = async () => {
  const token = getToken();
  if (!token) return [];
  const result = await apiFetch(`${API_BASE}/my-listings`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (result.error) return [];
  return normalizeData(result);
};

export const hideListing = async (id) => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  return apiFetch(`${API_BASE}/listings/${id}/hide`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` }
  });
};

// src/api/listings.js - À AJOUTER
// src/api/listings.js - À AJOUTER à la fin du fichier

// ============================================
// SUPPRESSION D'ANNONCE
// ============================================

/**
 * Supprime une annonce
 * @param {number} id - ID de l'annonce
 * @returns {Promise<Object>}
 * @throws {Error} Si l'utilisateur n'est pas connecté
 * @example
 * const result = await deleteListing(123);
 * if (!result.error) {
 *   // Annonce supprimée avec succès
 * }
 */
export const deleteListing = async (id) => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  
  return apiFetch(`${API_BASE}/listings/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
};
// /**
//  * Supprime une annonce
//  * @param {number} id - ID de l'annonce
//  * @returns {Promise<Object>}
//  */
// export const deleteListing = async (id) => {
//   const token = getToken();
//   if (!token) return { error: 'non_connecte' };
  
//   return apiFetch(`${API_BASE}/listings/${id}`, {
//     method: 'DELETE',
//     headers: { Authorization: `Bearer ${token}` }
//   });
// };