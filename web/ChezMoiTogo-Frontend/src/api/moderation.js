//Modération (admin)

/**
 * Services liés à la modération (accès admin requis)
 */
import { API_BASE, normalizeData, getToken, apiFetch } from './utils';

export const getModerationQueue = async () => {
  const token = getToken();
  if (!token) return [];
  const result = await apiFetch(`${API_BASE}/moderation/pending`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (result.error) return [];
  return normalizeData(result);
};

export const approveListing = async (id) => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  return apiFetch(`${API_BASE}/moderation/${id}/approve`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` }
  });
};

export const rejectListing = async (id, comment = '') => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  
  const body = comment ? new URLSearchParams({ comment }) : undefined;
  return apiFetch(`${API_BASE}/moderation/${id}/reject`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    ...(body ? { body } : {}),
  });
};

// src/api/moderation.js - À AJOUTER

// /**
//  * Supprime un utilisateur (admin uniquement)
//  * @param {number} id - ID de l'utilisateur
//  * @returns {Promise<Object>}
//  */
// export const deleteUser = async (id) => {
//   const token = getToken();
//   if (!token) return { error: 'non_connecte' };
  
//   return apiFetch(`${API_BASE}/moderation/user/${id}`, {
//     method: 'DELETE',
//     headers: { Authorization: `Bearer ${token}` }
//   });
// };

// src/api/moderation.js - À AJOUTER à la fin du fichier

// ============================================
// SUPPRESSION D'UTILISATEUR (ADMIN UNIQUEMENT)
// ============================================

/**
 * Supprime un utilisateur (admin uniquement)
 * @param {number} id - ID de l'utilisateur
 * @returns {Promise<Object>}
 * @example
 * const result = await deleteUser(42);
 * if (!result.error) {
 *   // Utilisateur supprimé avec succès
 * }
 */
export const deleteUser = async (id) => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  
  return apiFetch(`${API_BASE}/moderation/user/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
};