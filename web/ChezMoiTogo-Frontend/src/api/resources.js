// Données statiques (villes, quartiers, types, commodités)

/**
 * Services liés aux ressources statiques (villes, quartiers, types de propriétés, commodités)
 */
import { API_BASE, normalizeData } from './utils';

export const getPropertyTypes = async () => {
  try {
    const res = await fetch(`${API_BASE}/property-types`);
    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();
    return normalizeData(data);
  } catch {
    return [];
  }
};

export const getNeighborhoods = async () => {
  try {
    const res = await fetch(`${API_BASE}/neighborhoods`);
    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();
    return normalizeData(data);
  } catch {
    return [];
  }
};

export const getCities = async () => {
  try {
    const res = await fetch(`${API_BASE}/cities`);
    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();
    return normalizeData(data);
  } catch {
    return [];
  }
};

export const getAmenities = async () => {
  try {
    const res = await fetch(`${API_BASE}/amenities`);
    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();
    return normalizeData(data);
  } catch {
    return [];
  }
};