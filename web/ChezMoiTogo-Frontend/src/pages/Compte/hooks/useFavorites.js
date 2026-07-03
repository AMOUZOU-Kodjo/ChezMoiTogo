// src/pages/Compte/hooks/useFavorites.js

import { useState, useEffect, useCallback } from 'react';
import { getFavorites, addFavorite, removeFavorite } from '../../../api';

export const useFavorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingIds, setRemovingIds] = useState(new Set());

  const loadFavorites = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getFavorites();
      // ✅ S'assurer que chaque favori a un listing_id
      const formatted = data.map(item => ({
        ...item,
        listing_id: item.listing_id || item.id,
      }));
      setFavorites(formatted);
    } catch (error) {
      console.error('Erreur chargement favoris:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const removeFav = useCallback(async (listingId) => {
    // ✅ listingId est le listing_id à supprimer
    if (removingIds.has(listingId)) return false;
    
    setRemovingIds(prev => new Set([...prev, listingId]));
    setFavorites(prev => prev.filter(f => f.listing_id !== listingId));

    try {
      const result = await removeFavorite(listingId);
      
      if (result && result.error) {
        console.error('Erreur suppression favori:', result.error);
        await loadFavorites();
        return false;
      }
      
      await loadFavorites();
      return true;
      
    } catch (error) {
      console.error('Erreur suppression favori:', error);
      await loadFavorites();
      return false;
    } finally {
      setRemovingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(listingId);
        return newSet;
      });
    }
  }, [removingIds, loadFavorites]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  return { 
    favorites, 
    loading, 
    loadFavorites, 
    removeFav,
    removingIds 
  };
};