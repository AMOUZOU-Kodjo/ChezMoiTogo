// src/pages/Compte/components/MyListings.jsx

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Home, CheckCircle, Clock, User as UserIcon } from 'lucide-react';
import { ListingCard } from './ListingCard';
import { Pagination } from './Pagination';

const ITEMS_PER_PAGE = 8;

const STATS = [
  { label: 'Publiées', filter: l => l.moderation_status === 'published' || l.status === 'published', icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50', border: 'border-emerald-100' },
  { label: 'En attente', filter: l => (l.moderation_status || l.status) === 'pending', icon: Clock, color: 'text-amber-600 bg-amber-50', border: 'border-amber-100' },
  { label: 'Brouillons', filter: l => l.status === 'draft', icon: Home, color: 'text-gray-500 bg-gray-100', border: 'border-gray-200' },
  { label: 'Total', filter: l => true, icon: UserIcon, color: 'text-[#1A6B4A] bg-[#E6F2ED]', border: 'border-[#1A6B4A]/20' },
];

export const MyListings = ({ listings, loading, onSelect, onHide }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(listings.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentListings = listings.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  useEffect(() => setCurrentPage(1), [listings.length]);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    document.getElementById('listings-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="animate-[fadeUp_0.35s_ease_both]">
      {/* Statistiques */}
      <div className="bg-[#F4F6F5] pt-0 pb-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-1">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Mes annonces</h2>
            <p className="text-sm text-gray-500">Gérez vos annonces publiées en un coup d'œil</p>
          </div>
          <Link
            to="/depot-annonce"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] text-white text-sm font-semibold no-underline hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-300 group shrink-0"
          >
            <span className="text-lg leading-none group-hover:rotate-90 transition-transform duration-300">+</span>
            Publier une annonce
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STATS.map((s, i) => (
            <div
              key={s.label}
              className={`bg-white rounded-xl p-4 shadow-sm border ${s.border} hover:shadow-md hover:-translate-y-0.5 transition-all duration-300`}
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className={`inline-flex p-1.5 rounded-lg ${s.color} mb-2`}>
                <s.icon className={`h-4 w-4 ${s.color.split(' ')[0]}`} />
              </div>
              <p className="text-xl font-bold text-gray-900">{listings.filter(s.filter).length}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Liste des annonces */}
      <div
        id="listings-section"
        className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
        style={{ height: 'calc(100vh - 350px)' }}
      >
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-5">
          <h3 className="font-semibold text-gray-900 text-sm">
            Toutes mes annonces
            <span className="ml-2 text-xs font-normal text-gray-400">
              ({listings.length} annonce{listings.length > 1 ? 's' : ''})
            </span>
          </h3>
          {totalPages > 1 && (
            <span className="text-xs text-gray-400">Page {currentPage} / {totalPages}</span>
          )}
        </div>

        <div
          className="p-4 h-[calc(100%-60px)] overflow-y-auto custom-scrollbar"
          style={{ scrollbarWidth: 'thin', scrollbarColor: '#1A6B4A #E5E7EB' }}
        >
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
                  <div className="h-48 bg-gray-200" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="flex justify-between">
                      <div className="h-3 bg-gray-200 rounded w-1/3" />
                      <div className="h-3 bg-gray-200 rounded w-1/4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-20 h-20 rounded-2xl bg-[#E6F2ED] flex items-center justify-center mx-auto mb-4 animate-[scaleIn_0.5s_ease]">
                <Home size={36} className="text-[#1A6B4A]" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Aucune annonce publiée</h3>
              <p className="text-sm text-gray-500 max-w-sm mx-auto mb-6">
                Publiez votre première annonce et commencez à attirer des clients dès maintenant.
              </p>
              <Link
                to="/depot-annonce"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] text-white text-sm font-semibold no-underline hover:shadow-lg hover:scale-105 transition-all duration-200"
              >
                <span className="text-lg">+</span> Publier une annonce
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {currentListings.map((item, index) => (
                  <ListingCard
                    key={item.id}
                    listing={item}
                    delay={index * 80}
                    onClick={onSelect}
                    onHide={onHide}
                  />
                ))}
              </div>
              {totalPages > 1 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};