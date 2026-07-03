import { MapPin, Clock, Home, EyeOff, CheckCircle, AlertCircle } from 'lucide-react'
import { getListingPhoto } from '../../api'

const MyListingCard = ({ listing, onClick, delay = 0, onHide }) => {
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
          {listing.nb_pieces || listing.nombre_de_chambres ? (
            <span className="text-xs text-gray-500">
              🛏 {listing.nb_pieces || listing.nombre_de_chambres} pièce{listing.nb_pieces > 1 ? 's' : ''}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default MyListingCard
