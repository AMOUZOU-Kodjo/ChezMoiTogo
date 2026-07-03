// Authentification et gestion du profil


/**
 * Services liés à l'authentification et au profil utilisateur
 */
import { API_BASE, getToken, apiFetch } from './utils';

export const loginWithPassword = async (email, password) => {
  const params = new URLSearchParams({ email, password });
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
      signal: controller.signal,
    });
    clearTimeout(timeout);
    
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || 'Email ou mot de passe incorrect');
    }
    return res.json();
  } catch (err) {
    return { error: err.message };
  }
};

export const forgotPassword = async (email) => {
  const params = new URLSearchParams({ email });
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) throw new Error('Erreur');
    return res.json();
  } catch {
    return { error: 'Impossible d\'envoyer l\'email de réinitialisation' };
  }
};

export const resetPassword = async (data) => {
  const params = new URLSearchParams(data);
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) throw new Error('Erreur');
    return res.json();
  } catch {
    return { error: 'Impossible de réinitialiser le mot de passe' };
  }
};

export const updateProfile = async (profileData) => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  
  const params = new URLSearchParams(profileData);
  return apiFetch(`${API_BASE}/auth/profile`, {
    method: 'PUT',
    headers: { 
      Authorization: `Bearer ${token}`, 
      'Content-Type': 'application/x-www-form-urlencoded' 
    },
    body: params,
  });
};

export const updateProfilePhoto = async (file, extraFields = {}) => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  
  const fd = new FormData();
  fd.append('profile_photo', file);
  fd.append('_method', 'PUT'); // Simulation PUT request for Laravel/PHP backends
  Object.entries(extraFields).forEach(([k, v]) => fd.append(k, v));
  
  try {
    const res = await fetch(`${API_BASE}/auth/profile-photo`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      body: fd,
    });
    const json = await res.json();
    if (!res.ok) {
      return { 
        error: json.message || (json.errors ? Object.values(json.errors).flat().join(', ') : 'upload_failed') 
      };
    }
    return json;
  } catch {
    return { error: 'network' };
  }
};

export const logout = async () => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  return apiFetch(`${API_BASE}/auth/logout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` }
  });
};


// src/api/auth.js - À AJOUTER

/**
//  * Supprime la photo de profil de l'utilisateur connecté
//  * @returns {Promise<Object>} 
//  */
// export const deleteProfilePhoto = async () => {
//   const token = getToken();
//   if (!token) return { error: 'non_connecte' };
  
//   return apiFetch(`${API_BASE}/auth/profile-photo`, {
//     method: 'DELETE',
//     headers: { Authorization: `Bearer ${token}` }
//   });
// };

// src/api/auth.js - À AJOUTER (si utilisé)

// export const updateAvatar = async (file) => {
//   const token = getToken();
//   if (!token) return { error: 'non_connecte' };
  
//   const fd = new FormData();
//   fd.append('avatar', file);
  
//   try {
//     const res = await fetch(`${API_BASE}/auth/avatar`, {
//       method: 'POST',
//       headers: { Authorization: `Bearer ${token}` },
//       body: fd,
//     });
//     const json = await res.json();
//     if (!res.ok) return { error: json.message || 'Erreur' };
//     return json;
//   } catch {
//     return { error: 'network' };
//   }
// };

// export const deleteAvatar = async () => {
//   const token = getToken();
//   if (!token) return { error: 'non_connecte' };
//   return apiFetch(`${API_BASE}/auth/avatar`, {
//     method: 'DELETE',
//     headers: { Authorization: `Bearer ${token}` }
//   });
// };

// src/api/auth.js - À AJOUTER à la fin du fichier

// ============================================
// GESTION DE LA PHOTO DE PROFIL
// ============================================

/**
 * Supprime la photo de profil de l'utilisateur connecté
 * @returns {Promise<Object>} 
 * @example
 * const result = await deleteProfilePhoto();
 * if (!result.error) {
 *   // Photo supprimée avec succès
 * }
 */
export const deleteProfilePhoto = async () => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  
  return apiFetch(`${API_BASE}/auth/profile-photo`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
};

// ============================================
// GESTION DE L'AVATAR (optionnel - à vérifier avec le backend)
// ============================================

/**
 * Met à jour l'avatar de l'utilisateur connecté
 * @param {File} file - Image de l'avatar (jpg, jpeg, png, webp)
 * @returns {Promise<Object>}
 * @example
 * const result = await updateAvatar(avatarFile);
 * if (!result.error) {
 *   // Avatar mis à jour
 * }
 */
export const updateAvatar = async (file) => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  
  const fd = new FormData();
  fd.append('avatar', file);
  
  try {
    const res = await fetch(`${API_BASE}/auth/avatar`, {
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
        error: json.message || json.errors ? Object.values(json.errors).flat().join(', ') : 'Erreur lors de l\'upload' 
      };
    }
    return json;
  } catch {
    return { error: 'network' };
  }
};

/**
 * Supprime l'avatar de l'utilisateur connecté
 * @returns {Promise<Object>}
 * @example
 * const result = await deleteAvatar();
 * if (!result.error) {
 *   // Avatar supprimé
 * }
 */
export const deleteAvatar = async () => {
  const token = getToken();
  if (!token) return { error: 'non_connecte' };
  
  return apiFetch(`${API_BASE}/auth/avatar`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
};