import { MapPin, Trash2 } from 'lucide-react'
import { getListingPhoto } from '../../api'

const FavCard = ({ item, onOpen, onDelete, delay = 0 }) => {
  if (!item) return null
  return (
    <div
      className="bg-white rounded-xl border border-gray-100 overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-[0_10px_36px_rgba(26,107,74,0.12),0_3px_10px_rgba(0,0,0,0.07)] hover:-translate-y-0.5"
      style={{ animationDelay: `${delay}ms` }}
      onClick={() => onOpen(item)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onOpen(item)}
    >
      <div className="relative h-36 bg-gray-100">
        <img
          src={getListingPhoto(item) || ''}
          alt=""
          loading="lazy"
          className="w-full h-full object-cover"
        />
        <span className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-white/90 text-gray-700">
          {item?.property_type?.nom || item?.property_type_name || item?.type || '—'}
        </span>
        <button
          className="absolute bottom-2 right-2 flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-md bg-red-600 text-white border-none cursor-pointer transition-opacity hover:opacity-90"
          onClick={e => { e.stopPropagation(); onDelete(item?.id) }}
          title="Retirer des favoris"
        >
          <Trash2 size={12} /> Retirer
        </button>
      </div>
      <div className="p-3">
        <p className="text-sm font-semibold text-gray-900 leading-snug mb-1.5 line-clamp-2">{item?.description || item?.titre || item?.title || '—'}</p>
        <p className="flex items-center gap-1 text-xs text-gray-500">
          <MapPin size={11} className="text-[#1A6B4A] shrink-0" />
          {item?.neighborhood?.nom || item?.quartier || (item?.location || '').split(',')[0].trim() || '—'}
        </p>
      </div>
    </div>
  )
}

export default FavCard
