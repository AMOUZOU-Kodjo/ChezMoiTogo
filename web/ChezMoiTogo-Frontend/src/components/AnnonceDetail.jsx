import { useState, useEffect, useCallback } from 'react'
import { X, ChevronLeft, ChevronRight, Phone, MapPin, Maximize, Home, Heart, Zap, Droplets, Car, Accessibility, Send } from 'lucide-react'
import { getPhotoUrl as resolvePhoto, getListing } from '../api'
import { toggleFavorite, isFavorite, onFavoritesChange } from '../utils/favorites'
import { useNavigate } from 'react-router-dom'

const AnnonceDetail = ({ listing: propListing, listingId, onClose, onContact }) => {
  const [listing, setListing] = useState(propListing || null)
  const listingIdFinal = listingId || propListing?.id

  useEffect(() => {
    if (propListing) setListing(propListing)
    if (listingIdFinal) {
      getListing(listingIdFinal).then(data => {
        if (data) setListing(data)
      })
    }
  }, [propListing, listingIdFinal])
  const [imgIndex, setImgIndex] = useState(0)
  const [faved, setFaved] = useState(false)
  const navigate = useNavigate()

  const photos = (() => {
    const mainPhoto = listing.photo || listing.file_path
    if (mainPhoto && mainPhoto !== '[]') return [resolvePhoto(mainPhoto)]
    const all = listing.photos || listing.images || []
    if (all.length) return all.map(p => resolvePhoto(typeof p === 'object' ? p?.file_path : p))
    return []
  })()

  const commodities = listing.commodities || listing.amenities || []
  const amenityIcons = {
    'cash_power': { label: 'Cash Power', icon: Zap },
    'cash_power_personnel': { label: 'Cash Power Personnel', icon: Zap },
    'cash_power_commun': { label: 'Cash Power Commun', icon: Zap },
    'eau_tde': { label: 'Eau TDE', icon: Droplets },
    'eau_forage': { label: 'Eau Forage', icon: Droplets },
    'parking': { label: 'Parking', icon: Car },
    'acces_facile': { label: 'Accès facile', icon: Accessibility },
  }

  const getTypeName = () => listing.property_type?.nom || listing.property_type?.name || listing.property_type_name || ''
  const getNeighborhoodName = () => listing.neighborhood?.nom || listing.neighborhood?.name || listing.quartier || ''
  const getCityName = () => listing.ville || listing.neighborhood?.ville?.nom || ''
  const getFullOwnerName = () => {
    const u = listing.user
    if (u?.prenom && u?.nom) return `${u.prenom} ${u.nom}`
    return u?.name || listing.user_name || u?.prenom || u?.nom || 'Propriétaire'
  }
  const getOwnerPhone = () => listing.user?.telephone || listing.user?.phone || listing.user?.phone_number || listing.user?.whatsapp_number || listing.telephone || listing.phone || ''
  const getUserType = () => {
    const t = listing.user_type || listing.user?.type || ''
    if (t === 'agency' || t === 'agence') return 'Agence'
    return 'Propriétaire'
  }

  const prevImg = useCallback(() => setImgIndex(i => (i === 0 ? photos.length - 1 : i - 1)), [photos.length])
  const nextImg = useCallback(() => setImgIndex(i => (i === photos.length - 1 ? 0 : i + 1)), [photos.length])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') prevImg()
      if (e.key === 'ArrowRight') nextImg()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose, prevImg, nextImg])

  const formatPrice = (p) => {
    if (!p) return ''
    const num = typeof p === 'string' ? parseFloat(p) : p
    return num.toLocaleString('fr-FR') + ' FCFA'
  }

  const price = listing.prix || listing.price

  useEffect(() => {
    if (listing?.id) setFaved(isFavorite(listing.id))
    return onFavoritesChange(() => { if (listing?.id) setFaved(isFavorite(listing.id)) })
  }, [listing?.id])

  const toggleFav = async () => {
    try {
      const now = await toggleFavorite(listing)
      setFaved(now)
    } catch {
      setFaved(isFavorite(listing?.id))
    }
  }

  const phoneClean = getOwnerPhone().replace(/[^0-9]/g, '')

  const contractLabel = listing.contract_type === 'vente' ? 'Vente' : 'Location'
  const typeName = getTypeName()
  const neighborhoodName = getNeighborhoodName()
  const rooms = Number(listing.nombre_de_chambres) || listing.nb_pieces
  const surface = Number(listing.surface_m2) || listing.superficie

  return (
    <div className="fixed inset-0 z-50 flex bg-black/70" onClick={onClose}>
      <div className="relative w-full sm:w-11/12 lg:w-5/6 xl:w-4/5 h-full mx-auto bg-white shadow-2xl flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden" onClick={e => e.stopPropagation()}>

        <button onClick={onClose} className="fixed lg:absolute top-4 right-4 z-20 btn btn-circle btn-sm bg-black/40 hover:bg-black/60 border-none text-white shadow-lg">
          <X className="h-4 w-4" />
        </button>

        {/* Gallery */}
        <div className="relative w-full lg:w-2/3 lg:h-full bg-gray-900 flex-shrink-0 lg:flex lg:flex-row">
          <div className="relative w-full lg:flex-1 aspect-video lg:aspect-auto lg:h-full">
            {photos.length > 0 ? (
              <img src={photos[imgIndex]} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-lg">Aucune photo</div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />
            {photos.length > 1 && (
              <>
                <button onClick={prevImg} className="absolute left-3 top-1/2 -translate-y-1/2 btn btn-circle btn-sm bg-white/80 hover:bg-white border-none shadow-md">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button onClick={nextImg} className="absolute right-3 top-1/2 -translate-y-1/2 btn btn-circle btn-sm bg-white/80 hover:bg-white border-none shadow-md">
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
            <span className="absolute top-4 left-4 z-10 bg-brand-orange text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
              {contractLabel}
            </span>
          </div>
          {photos.length > 1 && (
            <div className="hidden lg:flex flex-col gap-2 p-2 bg-black/10 overflow-y-auto w-24 flex-shrink-0">
              {photos.map((p, i) => (
                <button key={i} onClick={() => setImgIndex(i)} className={`w-full aspect-video rounded-lg overflow-hidden border-2 shrink-0 ${i === imgIndex ? 'border-white' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                  <img src={p} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
          {photos.length > 1 && (
            <div className="flex lg:hidden gap-2 p-2 bg-black/10 overflow-x-auto w-full flex-shrink-0">
              {photos.map((p, i) => (
                <button key={i} onClick={() => setImgIndex(i)} className={`h-14 aspect-video rounded-lg overflow-hidden border-2 shrink-0 ${i === imgIndex ? 'border-white' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                  <img src={p} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="w-full lg:w-1/3 lg:overflow-y-auto p-4 sm:p-6 md:p-7 lg:p-8 flex flex-col">
          <div className="flex-1">
            <div className="mb-4">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">{typeName}</span>
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${getUserType() === 'Agence' ? 'bg-purple-500 text-white' : 'bg-blue-500 text-white'}`}>
                  {getUserType()}
                </span>
              </div>
              <p className="text-xs text-gray-400 mb-1">Publié par <span className="font-semibold text-gray-600">{getFullOwnerName()}</span></p>
              {listing.created_at && (
                <p className="text-[10px] text-gray-400">Publié le {new Date(listing.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
              )}
            </div>

            {/* Info cards grid */}
            <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-4">
              {price && (
                <div className="bg-brand-green/5 rounded-xl p-3 text-center border border-brand-green/10">
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Prix</p>
                  <p className="text-sm sm:text-base font-bold text-brand-green leading-tight mt-0.5">{formatPrice(price)}<span className="text-[10px] sm:text-xs font-normal text-gray-500">{listing.contract_type === 'location' ? '/mois' : ''}</span></p>
                </div>
              )}
              {rooms && (
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <Home className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                  <p className="text-xs text-gray-500">Pièces</p>
                  <p className="text-lg font-bold text-gray-800">{rooms}</p>
                </div>
              )}
              {surface && (
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <Maximize className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                  <p className="text-xs text-gray-500">Surface</p>
                  <p className="text-lg font-bold text-gray-800">{surface} m²</p>
                </div>
              )}
              {neighborhoodName && (
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <MapPin className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                  <p className="text-xs text-gray-500">Quartier</p>
                  <p className="text-sm font-bold text-gray-800 truncate">{neighborhoodName}</p>
                </div>
              )}
              {contractLabel && (
                <div className={`rounded-xl p-3 text-center ${contractLabel === 'Vente' ? 'bg-orange-50 border border-orange-200' : 'bg-sky-50 border border-sky-200'}`}>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Contrat</p>
                  <p className={`text-sm sm:text-base font-bold leading-tight mt-0.5 ${contractLabel === 'Vente' ? 'text-orange-700' : 'text-sky-700'}`}>{contractLabel}</p>
                </div>
              )}
              {typeName && (
                <div className="bg-brand-green/5 rounded-xl p-3 text-center border border-brand-green/10">
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Type</p>
                  <p className="text-sm sm:text-base font-bold text-brand-green leading-tight mt-0.5 truncate">{typeName}</p>
                </div>
              )}
              {listing.is_verified && (
                <div className="bg-green-50 rounded-xl p-3 text-center border border-green-200">
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Statut</p>
                  <p className="text-sm font-bold text-green-700 leading-tight mt-0.5">✓ Vérifié</p>
                </div>
              )}
              {listing.is_boosted && (
                <div className="bg-amber-50 rounded-xl p-3 text-center border border-amber-200">
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Promotion</p>
                  <p className="text-sm font-bold text-amber-700 leading-tight mt-0.5">⋆ En avant</p>
                </div>
              )}
              {listing.deposit_required && (
                <div className="bg-yellow-50 rounded-xl p-3 text-center border border-yellow-200">
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Caution</p>
                  <p className="text-sm font-bold text-yellow-700 leading-tight mt-0.5">Requis</p>
                </div>
              )}
            </div>

            {/* Amenities */}
            {commodities.length > 0 && (
              <div className="mb-4">
                <h3 className="font-bold text-gray-900 text-sm mb-2">Commodités</h3>
                <div className="flex flex-wrap gap-2">
                  {commodities.map((c, i) => {
                    const key = typeof c === 'string' ? c : (c.slug || c.nom || c)
                    const def = amenityIcons[key]
                    const Icon = def?.icon || Zap
                    return (
                      <span key={i} className="inline-flex items-center gap-1.5 text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full">
                        <Icon className="h-3.5 w-3.5 text-brand-green" />
                        {def?.label || (typeof c === 'string' ? c : c.nom || c.name || key)}
                      </span>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Description */}
            {(listing.description || listing.titre) && (
              <div className="mb-4">
                <h3 className="font-bold text-gray-900 text-sm mb-2">Description</h3>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                  {listing.description || listing.titre}
                </p>
              </div>
            )}
          </div>

          {/* Action block */}
          <div className="border-t border-gray-100 pt-4 mt-auto space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500 font-medium">{getFullOwnerName()}</p>
              {listing.created_at && (
                <span className="text-[10px] text-gray-400">
                  {new Date(listing.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {phoneClean && (
                <a href={`tel:${phoneClean}`} className="btn btn-sm sm:btn-md flex-1 bg-brand-green hover:bg-[#03544b] text-white border-none gap-1.5 sm:gap-2 text-xs sm:text-sm">
                  <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Appeler
                </a>
              )}
              <button onClick={() => { onClose(); onContact ? onContact(listing) : navigate('/compte?tab=chat', { state: { listing } }) }} className="btn btn-sm sm:btn-md flex-1 bg-blue-500 hover:bg-blue-600 text-white border-none gap-1.5 sm:gap-2 text-xs sm:text-sm">
                <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Contacter
              </button>
              <button onClick={toggleFav} className={`btn btn-sm sm:btn-md btn-square border-none ${faved ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                <Heart className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${faved ? 'fill-current' : ''}`} />
              </button>
            </div>
            <p className="text-[10px] text-gray-400 text-center">Le numéro n'est pas affiché. Les appels passent directement via le bouton.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnnonceDetail
