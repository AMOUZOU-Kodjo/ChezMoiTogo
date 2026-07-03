//Configuration, fetcher générique et helpers



/**
 * Configuration et utilitaires de l'API
 * Gère la base des requêtes, les URLs et les helpers partagés.
 */

export const API_BASE = import.meta.env.VITE_API_BASE || 'https://chezmoitogo-production.up.railway.app/api';
export const PHOTO_BASE = import.meta.env.VITE_STORAGE_BASE || 'https://chezmoitogo-production.up.railway.app/storage';

/**
 * Construit l'URL complète d'une photo.
 * @param {string|Object} photo - Le chemin ou l'objet photo
 * @returns {string|null} L'URL complète
 */
export const getPhotoUrl = (photo) => {
  if (!photo) return null;
  if (typeof photo === 'string' && photo.startsWith('http')) return photo;
  const clean = typeof photo === 'string' ? photo.replace(/^storage\//, '') : photo;
  return `${PHOTO_BASE}/${clean}`;
};

/**
 * Récupère la première photo d'une annonce (listing).
 * @param {Object} listing - L'objet annonce
 * @returns {string|null} L'URL de la photo principale
 */
export const getListingPhoto = (listing) => {
  if (!listing) return null;
  const first = listing.photos?.[0];
  const src = listing.photo || listing.file_path
    || (typeof first === 'object' ? first?.file_path : first)
    || listing.images?.[0];
  return getPhotoUrl(src);
};

/**
 * Normalise la réponse de l'API pour toujours retourner un tableau.
 * @param {any} data - Les données retournées par l'API
 * @returns {Array}
 */
export const normalizeData = (data) => Array.isArray(data) ? data : data?.data || [];

/**
 * Récupère le token de session depuis le localStorage.
 * @returns {string|null}
 */
export const getToken = () => localStorage.getItem('token');

/**
 * Fonction de fetch générique avec gestion du timeout (10s) et traitement centralisé des erreurs.
 * @param {string} url - L'URL de l'API
 * @param {Object} options - Options du fetch (headers, method, etc.)
 * @returns {Promise<Object>} Les données JSON ou un objet d'erreur
 */
export const apiFetch = async (url, options = {}) => {
  const { headers, ...rest } = options;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(url, { ...rest, headers, signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try {
        const body = await res.json();
        msg = body.message || body.error || '';
        // Extraction des erreurs de validation détaillées si présentes
        if (body.errors) {
          const details = Object.values(body.errors).flat().join(', ');
          msg = msg ? `${msg} : ${details}` : details;
        }
      } catch (e) {
        // Le parsing JSON a échoué, on garde le message d'erreur HTTP de base
      }
      return { error: msg };
    }
    
    return res.json();
  } catch (err) {
    clearTimeout(timeout);
    // Retourne une erreur réseau générique ou un timeout
    return { error: err.name === 'AbortError' ? 'timeout' : 'network' };
  }
};


// Ajoutez ces fonctions utilitaires
export const getErrorMessage = (error) => {
  if (error.response) {
    // Erreur API
    return error.response.data?.message || 'Erreur serveur';
  }
  if (error.request) {
    return 'Impossible de contacter le serveur';
  }
  return error.message || 'Erreur inconnue';
};

export const formatApiDate = (date) => {
  if (!date) return null;
  const d = new Date(date);
  return d.toISOString().split('T')[0]; // YYYY-MM-DD
};

// utils.js
export const logApiError = (context, error) => {
  if (import.meta.env.DEV) {
    console.error(`[API:${context}]`, error);
  }
  // En production, envoyez à un service comme Sentry
};