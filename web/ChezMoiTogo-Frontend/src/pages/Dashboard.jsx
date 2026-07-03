import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Home, EyeOff, Clock, CheckCircle, AlertCircle, Bell,
  ChevronLeft as ChevronLeftIcon, ChevronRight as ChevronRightIcon,
  MapPin, User as UserIcon, Bed, Maximize, Building,
} from 'lucide-react'
import { getMyListings, hideListing, getListingPhoto } from '../api'

function ListingCard({ listing, onClick, delay = 0, onHide }) {
  const status = listing.moderation_status || listing.status || 'pending'
  const statusConfig = {
    published: { label: 'Publiée', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle },
    pending: { label: 'En attente', color: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock },
    rejected: { label: 'Rejetée', color: 'bg-rose-50 text-rose-700 border-rose-200', icon: AlertCircle },
    draft: { label: 'Brouillon', color: 'bg-gray-100 text-gray-600 border-gray-200', icon: Home },
  }
  const cfg = statusConfig[status] || statusConfig.pending
  const StatusIcon = cfg.icon

  const title = listing.title || listing.titre || listing.description?.slice(0, 60) || 'Annonce sans titre'
  const price = listing.prix || listing.price
  const photo = getListingPhoto(listing) || ''
  const location = listing.neighborhood?.nom || listing.quartier || (listing.location || '').split(',')[0].trim() || '—'
  const type = listing.property_type?.nom || listing.property_type_name || listing.type || '—'
  const rooms = Number(listing.nombre_de_chambres) || listing.rooms || listing.nb_pieces
  const surface = Number(listing.surface_m2) || listing.surface || listing.superficie

  return (
    <div
      className="group bg-white rounded-2xl border border-gray-100 overflow-hidden cursor-pointer transition-all duration-500 hover:shadow-[0_20px_60px_rgba(26,107,74,0.15),0_8px_20px_rgba(0,0,0,0.06)] hover:-translate-y-2 hover:border-[#1A6B4A]/20"
      style={{
        animation: 'fadeUp 0.5s ease both',
        animationDelay: `${delay}ms`
      }}
      onClick={() => onClick(listing)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onClick(listing)}
    >
      <div className="relative h-48 bg-gray-100 overflow-hidden">
        {photo ? (
          <img
            src={photo}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
            <Home size={40} className="text-gray-300" />
          </div>
        )}

        <div className={`absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.color} backdrop-blur-sm bg-opacity-90`}>
          <StatusIcon size={12} />
          {cfg.label}
        </div>

        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-xs font-semibold text-gray-700 border border-white/20 shadow-sm">
          {type}
        </div>

        {price && (
          <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-xl bg-white/95 backdrop-blur-sm shadow-lg">
            <span className="text-sm font-bold text-gray-900">
              {Number(price).toLocaleString()} <span className="text-xs font-normal text-gray-500">F</span>
            </span>
          </div>
        )}

        {status === 'published' && (
          <button
            className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/90 backdrop-blur-sm text-white text-xs font-semibold border-none cursor-pointer opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-rose-600 hover:scale-105"
            onClick={e => {
              e.stopPropagation();
              onHide?.(listing.id)
            }}
            title="Masquer l'annonce"
          >
            <EyeOff size={13} /> Masquer
          </button>
        )}
      </div>

      <div className="p-4">
        <h3 className="text-sm font-semibold text-gray-900 leading-snug line-clamp-2 mb-1.5 group-hover:text-[#1A6B4A] transition-colors duration-300">
          {title}
        </h3>

        <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
          <MapPin size={11} className="text-[#1A6B4A] shrink-0" />
          <span className="truncate">{location}</span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-gray-50">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Clock size={11} />
            {listing.created_at ? new Date(listing.created_at).toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            }) : '—'}
          </div>
          {rooms && (
            <span className="text-xs text-gray-500">
              🛏 {rooms} pièce{rooms > 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  const getPageNumbers = () => {
    const pages = []
    const maxVisible = 5

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i)
        pages.push('...')
        pages.push(totalPages)
      } else if (currentPage >= totalPages - 2) {
        pages.push(1)
        pages.push('...')
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i)
      } else {
        pages.push(1)
        pages.push('...')
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i)
        pages.push('...')
        pages.push(totalPages)
      }
    }
    return pages
  }

  return (
    <div className="flex items-center justify-center gap-1.5 mt-6 pt-4 border-t border-gray-100">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 border border-gray-200 hover:border-gray-300"
      >
        <ChevronLeftIcon size={15} />
        Précédent
      </button>

      <div className="flex gap-1">
        {getPageNumbers().map((page, index) => (
          page === '...' ? (
            <span key={`ellipsis-${index}`} className="px-3 py-2 text-sm text-gray-400">…</span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                currentPage === page
                  ? 'bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {page}
            </button>
          )
        ))}
      </div>

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 border border-gray-200 hover:border-gray-300"
      >
        Suivant
        <ChevronRightIcon size={15} />
      </button>
    </div>
  )
}

const Dashboard = () => {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 8

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getMyListings()
      setListings(data)
      setCurrentPage(1)
    } catch {
      setError('Impossible de charger vos annonces.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleHide = async (id) => {
    try {
      await hideListing(id)
      setListings(prev => prev.filter(l => l.id !== id))
    } catch {}
  }

  const totalPages = Math.ceil(listings.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const currentListings = listings.slice(startIndex, startIndex + itemsPerPage)

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return
    setCurrentPage(page)
    const el = document.getElementById('listings-section')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="min-h-screen bg-[#F4F6F5] font-['Inter',sans-serif]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <Link to="/" className="inline-flex items-center gap-1.5 text-2xl font-black no-underline mb-1">
              <span className="w-9 h-9 bg-[#068374] text-white rounded-lg flex items-center justify-center text-xl font-bold">C</span>
              <span><span className="text-[#068374]">ChezMoi</span><span className="text-[#d55924]">Togo</span></span>
            </Link>
            <h2 className="text-2xl font-bold text-gray-900 mt-2">Tableau de bord</h2>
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

        {/* Notification pending */}
        {listings.some(l => (l.moderation_status || l.status) === 'pending') && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 mb-6">
            <Bell className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-700">Certaines annonces sont en attente de modération. Le délai est généralement de 24h.</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            {
              label: 'Publiées',
              value: listings.filter(l => (l.moderation_status === 'published' || l.status === 'published')).length,
              icon: CheckCircle,
              color: 'text-emerald-600 bg-emerald-50',
              border: 'border-emerald-100'
            },
            {
              label: 'En attente',
              value: listings.filter(l => (l.moderation_status || l.status) === 'pending').length,
              icon: Clock,
              color: 'text-amber-600 bg-amber-50',
              border: 'border-amber-100'
            },
            {
              label: 'Brouillons',
              value: listings.filter(l => l.status === 'draft').length,
              icon: Home,
              color: 'text-gray-500 bg-gray-100',
              border: 'border-gray-200'
            },
            {
              label: 'Total',
              value: listings.length,
              icon: UserIcon,
              color: 'text-[#1A6B4A] bg-[#E6F2ED]',
              border: 'border-[#1A6B4A]/20'
            },
          ].map((s, i) => (
            <div
              key={s.label}
              className={`bg-white rounded-xl p-4 shadow-sm border ${s.border} hover:shadow-md hover:-translate-y-0.5 transition-all duration-300`}
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className={`inline-flex p-1.5 rounded-lg ${s.color} mb-2`}>
                <s.icon className={`h-4 w-4 ${s.color.split(' ')[0]}`} />
              </div>
              <p className="text-xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Section des annonces */}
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
              <span className="text-xs text-gray-400">
                Page {currentPage} / {totalPages}
              </span>
            )}
          </div>

          <div
            className="p-4 h-[calc(100%-60px)] overflow-y-auto custom-scrollbar"
            style={{
              scrollbarWidth: 'thin',
              scrollbarColor: '#1A6B4A #E5E7EB'
            }}
          >
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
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
            ) : error ? (
              <div className="text-center py-16 px-4">
                <div className="w-20 h-20 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle size={36} className="text-red-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Erreur</h3>
                <p className="text-sm text-gray-500 mb-6">{error}</p>
                <button
                  onClick={load}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] text-white text-sm font-semibold hover:shadow-lg transition-all duration-200"
                >
                  Réessayer
                </button>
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
                      onClick={() => {}}
                      onHide={handleHide}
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
    </div>
  )
}

export default Dashboard