// src/pages/Compte/hooks/useListings.js

import { useState, useEffect, useCallback } from 'react';
import { getMyListings, hideListing } from '../../../api';

export const useListings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadListings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getMyListings();
      setListings(data);
    } catch (error) {
      console.error('Erreur chargement annonces:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const hideListingById = useCallback(async (id) => {
    try {
      const result = await hideListing(id);
      if (!result.error) {
        setListings(prev => prev.filter(l => l.id !== id));
        return { success: true };
      }
      return { success: false, error: result.error };
    } catch (error) {
      console.error('Erreur masquage annonce:', error);
      return { success: false, error: error.message };
    }
  }, []);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  return { listings, loading, loadListings, hideListingById };
};