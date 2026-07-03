import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getListingPhoto } from '../api'
import { toggleFavorite, isFavorite, onFavoritesChange } from '../utils/favorites'

const HeartFilled = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
)

const HeartOutline = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
)

const PhoneIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
)

const ChatIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
)

const PinIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
)

const normalizePhone = (item) => {
  return item.phone || item.phone_number || item.user?.telephone || item.user?.phone || item.user?.phone_number || item.user?.whatsapp_number || '+22800000000'
}

const getUserType = (item) => {
  const t = item.user_type || item.user?.type || ''
  return t === 'agency' || t === 'agence' ? 'Agence' : 'Propriétaire'
}

const getNeighborhoodName = (item) => {
  if (item.neighborhood?.nom) return item.neighborhood.nom
  if (item.location) return item.location.split(',')[0].trim()
  return ''
}

const toModal = (item) => ({
  id: item.id,
  description: item.title || item.description,
  contract_type: item.contract === 'Vente' ? 'vente' : (item.contract_type || 'location'),
  price: item.prix || item.price,
  superficie: Number(item.surface_m2) || item.surface || item.superficie,
  nb_pieces: Number(item.nombre_de_chambres) || item.rooms || item.nb_pieces,
  property_type: typeof item.property_type === 'object' ? item.property_type : { nom: item.type || item.property_type },
  neighborhood: typeof item.neighborhood === 'object' ? item.neighborhood : { nom: (item.location || '').split(',')[0].trim() },
  ville: typeof item.neighborhood === 'object' ? item.neighborhood?.nom : (item.location || '').split(', ')[1],
  photo: item.photo || item.file_path,
  photos: item.photos || [item.photo || item.file_path].filter(Boolean),
  user: item.user || { id: item.user_id, name: 'Propriétaire', telephone: normalizePhone(item) },
  user_id: item.user_id || item.user?.id,
  user_type: item.user_type || item.user?.type || '',
  commodities: item.commodities || item.amenities || [],
  created_at: item.created_at || new Date().toISOString(),
})

const amenityLabels = {
  cash_power_personnel: 'Électricité',
  cash_power_commun: 'Élec. Commune',
  eau_tde: 'Eau TDE',
  eau_forage: 'Eau Forage',
  parking: 'Parking',
  acces_facile: 'Accès facile',
}

const ListingCard = ({ item, onSelect, className = '', delay = 0, compact = false }) => {
  const navigate = useNavigate()
  const [faved, setFaved] = useState(() => isFavorite(item.id))

  useEffect(() => {
    setFaved(isFavorite(item.id))
    return onFavoritesChange(() => setFaved(isFavorite(item.id)))
  }, [item.id])

  const handleFav = async (e) => {
    e.stopPropagation()
    setFaved(await toggleFavorite(item))
  }

  const photoUrl = getListingPhoto(item)
  const phone = normalizePhone(item)
  const modal = toModal(item)

  const contract = item.contract === 'Vente' || item.contract_type === 'vente' ? 'Vente' : 'Location'
  const userTypeLabel = getUserType(item)

  const badges = []
  if (item.badge) badges.push({ text: item.badge, cls: 'bg-brand-orange text-white' })
  badges.push({ text: contract, cls: contract === 'Vente' ? 'bg-orange-500 text-white' : 'bg-sky-500 text-white' })
  badges.push({ text: userTypeLabel, cls: userTypeLabel === 'Agence' ? 'bg-purple-500 text-white' : 'bg-blue-500 text-white' })

  const propertyType = typeof item.property_type === 'object' ? item.property_type?.nom : (item.type || item.property_type)
  const neighborhood = getNeighborhoodName(item)
  const rooms = Number(item.nombre_de_chambres) || item.rooms || item.nb_pieces
  const surface = Number(item.surface_m2) || item.surface || item.superficie
  const amenitiesList = item.commodities || item.amenities || []
  const title = item.title || item.description || 'Annonce sans titre'

  return (
    <div
      onClick={() => onSelect?.(modal)}
      className={`bg-white shadow-sm border border-gray-100 rounded-xl overflow-hidden group hover:shadow-xl transition-all duration-300 cursor-pointer ${compact ? '' : 'min-w-[280px] w-[280px] sm:min-w-[300px] sm:w-[300px] flex-shrink-0'} ${className}`}
      style={{ animation: delay ? `fadeUp 0.5s ease both ${delay}ms` : undefined }}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-gray-200">
        <img src={photoUrl} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {badges.map((b, i) => (
            <span key={i} className={`text-xs font-bold px-3 py-1 rounded-full shadow-sm ${b.cls}`}>{b.text}</span>
          ))}
        </div>
        <button
          onClick={handleFav}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center border-none shadow-sm cursor-pointer transition-all ${faved ? 'bg-red-100 text-red-500' : 'bg-white hover:bg-gray-50 text-gray-700'}`}
        >
          {faved ? <HeartFilled /> : <HeartOutline />}
        </button>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <div className="grid grid-cols-2 gap-1.5">
          {propertyType && (
            <span className="text-[11px] font-semibold bg-brand-green/10 text-brand-green px-2.5 py-1 rounded-full text-center truncate">{propertyType}</span>
          )}
          {neighborhood && (
            <span className="text-[11px] bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full text-center truncate inline-flex items-center justify-center gap-1">
              <PinIcon /> {neighborhood}
            </span>
          )}
          <span className="text-[11px] font-bold bg-brand-green/10 text-brand-green px-2.5 py-1 rounded-full text-center truncate">
            {new Intl.NumberFormat('fr-FR').format(item.prix || item.price)} FCFA
          </span>
          {rooms && (
            <span className="text-[11px] bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full font-medium text-center">{rooms} pièce{rooms > 1 ? 's' : ''}</span>
          )}
          {surface && !rooms && (
            <span className="text-[11px] bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full font-medium text-center">{surface} m²</span>
          )}
          {!rooms && !surface && amenitiesList.slice(0, 2).map((c, i) => {
            const slug = typeof c === 'string' ? c : (c.slug || c.nom)
            return <span key={i} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-center truncate">{amenityLabels[slug] || slug}</span>
          })}
        </div>

        {surface && rooms && (
          <div className="flex gap-1.5 mt-1.5">
            <span className="text-[11px] bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full font-medium">{surface} m²</span>
          </div>
        )}

        {amenitiesList.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {amenitiesList.slice(0, 3).map((c, i) => {
              const slug = typeof c === 'string' ? c : (c.slug || c.nom)
              return <span key={i} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{amenityLabels[slug] || slug}</span>
            })}
          </div>
        )}

        {!compact && (
          <div className="grid grid-cols-2 gap-2 mt-3">
            <a href={`tel:${phone}`} onClick={e => e.stopPropagation()} className="inline-flex items-center justify-center gap-1 text-xs font-semibold py-2.5 rounded-lg bg-brand-green text-white hover:bg-brand-green/90 transition-colors no-underline">
              <PhoneIcon /> Appeler
            </a>
            <button onClick={e => { e.stopPropagation(); navigate('/compte?tab=chat', { state: { listing: modal } }) }} className="inline-flex items-center justify-center gap-1 text-xs font-semibold py-2.5 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-colors border-none cursor-pointer">
              <ChatIcon /> Contacter
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default ListingCard
