// src/api/agency.js
// ============================================
// SERVICES LIÉS AUX AGENCES
// ============================================

import { API_BASE, getToken, apiFetch } from './utils';

/**
 * Crée un profil agence pour l'utilisateur connecté
 * @param {Object} data - Données de l'agence
 * @param {string} data.nom - Nom de l'agence (requis)
 * @param {string} [data.description] - Description de l'agence
 * @param {File} [data.logo] - Logo de l'agence (image)
 * @returns {Promise<Object>}
 * @example
 * const result = await createAgency({
 *   nom: 'Mon Agence',
 *   description: 'Agence immobilière spécialisée',
 *   logo: logoFile
 * });
 * if (!result.error) {
 *   // Agence créée avec succès
 * }
 */
export const createAgency = async (data) => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  
  const fd = new FormData();
  fd.append('nom', data.nom);
  if (data.description) fd.append('description', data.description);
  if (data.logo) fd.append('logo', data.logo);
  
  try {
    const res = await fetch(`${API_BASE}/agence`, {
      method: 'POST',
      headers: { 
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      },
      body: fd,
    });
    const json = await res.json();
    if (!res.ok) {
      return { 
        error: json.message || (json.errors ? Object.values(json.errors).flat().join(', ') : 'Erreur lors de la création')
      };
    }
    return json;
  } catch {
    return { error: 'network' };
  }
};

/**
 * Met à jour le profil agence de l'utilisateur connecté
 * @param {Object} data - Données à mettre à jour
 * @param {string} [data.nom] - Nom de l'agence
 * @param {string} [data.description] - Description de l'agence
 * @param {File} [data.logo] - Logo de l'agence (image)
 * @returns {Promise<Object>}
 * @example
 * const result = await updateAgency({
 *   nom: 'Nouveau Nom',
 *   description: 'Nouvelle description'
 * });
 */
export const updateAgency = async (data) => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  
  const fd = new FormData();
  fd.append('_method', 'PUT');
  if (data.nom) fd.append('nom', data.nom);
  if (data.description) fd.append('description', data.description);
  if (data.logo) fd.append('logo', data.logo);
  
  try {
    const res = await fetch(`${API_BASE}/agence`, {
      method: 'POST',
      headers: { 
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      },
      body: fd,
    });
    const json = await res.json();
    if (!res.ok) {
      return { 
        error: json.message || (json.errors ? Object.values(json.errors).flat().join(', ') : 'Erreur lors de la mise à jour')
      };
    }
    return json;
  } catch {
    return { error: 'network' };
  }
};

/**
 * Vérifie une agence (admin uniquement)
 * @param {number} id - ID de l'agence
 * @returns {Promise<Object>}
 * @example
 * const result = await verifyAgency(1);
 * if (!result.error) {
 *   // Agence vérifiée avec succès
 * }
 */
export const verifyAgency = async (id) => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  
  return apiFetch(`${API_BASE}/admin/agences/${id}/verify`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` }
  });
};

/**
 * Récupère le profil agence de l'utilisateur connecté
 * @returns {Promise<Object>}
 * @example
 * const agency = await getMyAgency();
 * if (!agency.error) {
 *   console.log(agency.data);
 * }
 */
export const getMyAgency = async () => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  
  return apiFetch(`${API_BASE}/agence`, {
    headers: { Authorization: `Bearer ${token}` }
  });
};