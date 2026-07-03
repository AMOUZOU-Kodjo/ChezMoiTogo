// src/pages/Compte/utils/helpers.js

import { AMENITY_LABELS } from './constants';

/**
 * Récupère le libellé du rôle utilisateur
 */
export const getRoleLabel = (user) => {
  if (!user) return '';
  const t = user.user_type || user.type || user.role || '';
  const roles = {
    agency: 'Agence',
    agence: 'Agence',
    offreur: 'Propriétaire',
    proprietaire: 'Propriétaire',
    owner: 'Propriétaire',
    particulier: 'Particulier',
    demandeur: 'Demandeur',
  };
  return roles[t] || (t ? t.charAt(0).toUpperCase() + t.slice(1) : '');
};

/**
 * Calcule le score de complétion du profil
 */
export const getProfileScore = (user) => {
  if (!user) return 0;
  let score = 0;
  if (user.prenom || user.name) score += 35;
  if (user.nom) score += 35;
  if (user.email) score += 30;
  return score;
};

/**
 * Récupère le nom d'affichage de l'utilisateur
 */
export const getDisplayName = (user) => {
  if (!user) return 'Utilisateur';
  const name = [user.prenom, user.nom].filter(Boolean).join(' ') || user.name || user.identifier || user.email || 'Utilisateur';
  const excluded = ['propriétaire', 'proprietaire', 'offreur', 'agence', 'demandeur', 'particulier'];
  return excluded.includes(name.toLowerCase().trim()) ? user.email || 'Utilisateur' : name;
};

/**
 * Récupère le type de contrat (location/vente)
 */
export const getContractType = (item) => {
  const c = (item.contract_type || item.contract || '').toLowerCase();
  return c === 'vente' ? 'vente' : 'location';
};

/**
 * Récupère le nom du quartier
 */
export const getNeighborhoodName = (item) => {
  if (item.neighborhood?.nom) return item.neighborhood.nom;
  if (item.quartier) return item.quartier;
  if (item.location) return item.location.split(',')[0].trim();
  return '';
};

/**
 * Récupère le numéro de téléphone
 */
export const getPhone = (item) => {
  return item.phone || 
         item.telephone || 
         item.phone_number || 
         item.user?.telephone || 
         item.user?.phone || 
         item.user?.phone_number || 
         item.user?.whatsapp_number || 
         '';
};

/**
 * Récupère le nom de l'utilisateur
 */
export const getOwnerName = (item) => {
  const prenom = item.user?.prenom || item.prenom;
  const nom = item.user?.nom || item.nom;
  if (prenom || nom) {
    return [prenom, nom].filter(Boolean).join(' ');
  }
  return item.user?.name || item.user_name || 'Propriétaire';
};

/**
 * Formate le prix
 */
export const formatPrice = (price) => {
  if (!price) return '0 FCFA';
  return new Intl.NumberFormat('fr-FR').format(Number(price)) + ' FCFA';
};

/**
 * Formate une date
 */
export const formatDate = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Transforme les données pour le modal de détail
 */
export const toModal = (item) => ({
  id: item.id,
  description: item.title || item.description,
  contract_type: getContractType(item),
  price: item.price || item.prix,
  prix: item.prix || item.price,
  superficie: Number(item.surface_m2) || item.surface || item.superficie,
  nb_pieces: Number(item.nombre_de_chambres) || item.rooms || item.nb_pieces,
  property_type: typeof item.property_type === 'object'
    ? item.property_type
    : { nom: item.type || item.property_type || item.property_type_name },
  neighborhood: typeof item.neighborhood === 'object'
    ? item.neighborhood
    : { nom: item.quartier || (item.location || '').split(',')[0]?.trim() },
  ville: item.ville || item.neighborhood?.ville?.nom || '',
  photo: item.photo || item.file_path,
  photos: item.photos || [item.photo || item.file_path].filter(Boolean),
  user: item.user || {
    id: item.user_id,
    name: item.user_name || 'Propriétaire',
    telephone: getPhone(item),
  },
  user_id: item.user_id || item.user?.id,
  user_type: item.user_type || item.user?.type || '',
  commodities: item.commodities || item.amenities || [],
  created_at: item.created_at || new Date().toISOString(),
});

/**
 * Récupère l'icône d'une commodité
 */
export const getAmenityIcon = (slug) => {
  const icons = {
    cash_power_personnel: '⚡',
    cash_power_commun: '⚡',
    eau_tde: '💧',
    eau_forage: '💧',
    parking: '🅿️',
    acces_facile: '♿',
  };
  return icons[slug] || '📍';
};

/**
 * Récupère le label d'une commodité
 */
export const getAmenityLabel = (slug) => {
  return AMENITY_LABELS[slug] || slug;
};