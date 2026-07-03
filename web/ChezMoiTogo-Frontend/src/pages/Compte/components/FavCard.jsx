// src/pages/Compte/components/FavCard.jsx

import { useState } from 'react';
import { MapPin, Trash2, LoaderCircle } from 'lucide-react';
import { getListingPhoto } from '../../../api';
import { getNeighborhoodName } from '../utils/helpers';

export const FavCard = ({ item, onOpen, onDelete, delay = 0, isRemoving = false }) => {
  if (!item) return null;

  // ✅ Extraire les données de l'annonce (imbriquée dans listing)
  const listing = item.listing || item; // Si pas de listing, utiliser item directement
  const listingId = item.listing_id || item.id;
  const favoriteId = item.id;

  const [localRemoving, setLocalRemoving] = useState(false);
  const isDeleting = isRemoving || localRemoving;

  // ✅ Utiliser les fonctions avec les bonnes données
  const photoUrl = listing.photos?.[0]?.file_path 
    ? getListingPhoto({ photo: listing.photos[0].file_path })
    : getListingPhoto(listing);
  
  const location = getNeighborhoodName(listing);
  const type = listing.property_type?.nom || listing.type || '—';
  const title = listing.description || listing.titre || listing.title || '—';
  const price = listing.prix || listing.price;

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (isDeleting) return;
    
    setLocalRemoving(true);
    try {
      // ✅ Supprimer avec le listing_id (comme le demande l'API)
      await onDelete(listingId);
    } catch (error) {
      console.error('Erreur suppression:', error);
    } finally {
      setLocalRemoving(false);
    }
  };

  return (
    <div
      className={`bg-white rounded-xl border border-gray-100 overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-[0_10px_36px_rgba(26,107,74,0.12),0_3px_10px_rgba(0,0,0,0.07)] hover:-translate-y-0.5 ${
        isDeleting ? 'opacity-50 pointer-events-none' : ''
      }`}
      style={{ animationDelay: `${delay}ms` }}
      onClick={() => !isDeleting && onOpen(listing)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && !isDeleting && onOpen(listing)}
    >
      {/* Image */}
      <div className="relative h-36 bg-gray-100">
        {photoUrl && (
          <img
            src={photoUrl}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        )}
        
        {/* Type de bien */}
        <span className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-white/90 text-gray-700">
          {type}
        </span>
        
        {/* Prix */}
        {price && (
          <span className="absolute bottom-2 left-2 text-xs font-bold px-2 py-1 rounded-md bg-white/90 text-[#1A6B4A]">
            {new Intl.NumberFormat('fr-FR').format(Number(price))} FCFA
          </span>
        )}

        {/* Bouton Retirer */}
        <button
          className={`absolute bottom-2 right-2 flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-md text-white border-none cursor-pointer transition-all ${
            isDeleting 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-red-600 hover:bg-red-700 hover:scale-105'
          }`}
          onClick={handleDelete}
          disabled={isDeleting}
          title="Retirer des favoris"
        >
          {isDeleting ? (
            <>
              <LoaderCircle size={12} className="animate-spin" /> Suppression...
            </>
          ) : (
            <>
              <Trash2 size={12} /> Retirer
            </>
          )}
        </button>
      </div>

      {/* Contenu */}
      <div className="p-3">
        <p className="text-sm font-semibold text-gray-900 leading-snug mb-1.5 line-clamp-2">
          {title}
        </p>
        <p className="flex items-center gap-1 text-xs text-gray-500">
          <MapPin size={11} className="text-[#1A6B4A] shrink-0" />
          {location || '—'}
        </p>
      </div>
    </div>
  );
};