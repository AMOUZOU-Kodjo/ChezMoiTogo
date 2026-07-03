// src/pages/Compte/components/FavoritesList.jsx

import { Link } from 'react-router-dom';
import { Heart, Home } from 'lucide-react';
import { FavCard } from './FavCard';

export const FavoritesList = ({ favorites, onOpen, onRemove, removingIds = new Set() }) => {
  if (!favorites || favorites.length === 0) {
    return (
      <div className="text-center py-16 px-4">
        <div className="w-16 h-16 rounded-2xl bg-[#E6F2ED] flex items-center justify-center mx-auto mb-4 animate-[scaleIn_0.5s_ease]">
          <Heart size={30} className="text-[#1A6B4A]" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-2">Aucun favori pour l'instant</h3>
        <p className="text-sm text-gray-500 max-w-sm mx-auto mb-6">
          Ajoutez des annonces à vos favoris pour les retrouver ici facilement.
        </p>
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] text-white text-sm font-semibold no-underline hover:shadow-lg hover:scale-105 transition-all duration-200"
        >
          <Home size={14} /> Parcourir les annonces
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
      {favorites.map((item, i) => {
        const listingId = item.listing_id || item.id;
        return (
          <FavCard
            key={listingId}
            item={item}
            delay={i * 55}
            onOpen={onOpen}
            onDelete={onRemove}
            isRemoving={removingIds.has(listingId)}
          />
        );
      })}
    </div>
  );
};