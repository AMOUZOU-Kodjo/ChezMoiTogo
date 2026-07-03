// src/pages/Compte/utils/constants.js

export const TABS = [
  { id: 'profil', label: 'Mon profil', icon: 'Settings' },
  { id: 'annonces', label: 'Mes annonces', icon: 'Home' },
  { id: 'favoris', label: 'Mes favoris', icon: 'Heart' },
  { id: 'alertes', label: 'Mes alertes', icon: 'Bell' },
  { id: 'chat', label: 'Messages', icon: 'MessageSquare' },
];

export const CONTRACT_LABELS = {
  location: 'Location',
  vente: 'Vente',
};

export const BUDGET_LABELS = {
  '50000': '50 000 F',
  '100000': '100 000 F',
  '200000': '200 000 F',
  '500000': '500 000 F',
  '1000000': '1 000 000 F',
  '5000000': '5 000 000 F',
};

export const STATUS_CONFIG = {
  published: { label: 'Publiée', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  pending: { label: 'En attente', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  rejected: { label: 'Rejetée', color: 'bg-rose-50 text-rose-700 border-rose-200' },
  draft: { label: 'Brouillon', color: 'bg-gray-100 text-gray-600 border-gray-200' },
};

export const AMENITY_LABELS = {
  cash_power_personnel: 'Électricité',
  cash_power_commun: 'Élec. commune',
  eau_tde: 'Eau TDE',
  eau_forage: 'Eau Forage',
  parking: 'Parking',
  acces_facile: 'Accès facile',
};