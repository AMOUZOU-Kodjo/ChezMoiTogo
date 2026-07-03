// import { useState, useEffect } from 'react'
// import { Link, useNavigate } from 'react-router-dom'
// import { Heart, RefreshCw, Phone, Send } from 'lucide-react'
// import { getListingPhoto } from '../api'
// import { getFavorites, removeFavorite } from '../utils/favorites'
// import AnnonceDetail from '../components/AnnonceDetail'

// const normalizePhone = (item) => item.phone || item.telephone || item.phone_number || item.user?.telephone || item.user?.phone || item.user?.phone_number || item.user?.whatsapp_number || '+22800000000'
// const getUserType = (item) => {
//   const t = item.user_type || item.user?.type || ''
//   return t === 'agency' ? 'Agence' : 'Propriétaire'
// }
// const getNeighborhoodName = (item) => {
//   if (item.neighborhood?.nom) return item.neighborhood.nom
//   if (item.quartier) return item.quartier
//   if (item.location) return item.location.split(',')[0].trim()
//   return ''
// }

// const PinIcon = () => (
//   <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
//     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
//   </svg>
// )

// const Favoris = () => {
//   const [favorites, setFavorites] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [selectedListing, setSelectedListing] = useState(null)
//   const navigate = useNavigate()

//   const load = async () => {
//     setLoading(true)
//     setFavorites(await getFavorites())
//     setLoading(false)
//   }

//   useEffect(() => { load() }, [])

//   const remove = async (id, e) => {
//     e.stopPropagation()
//     await removeFavorite(id)
//     setFavorites(await getFavorites())
//   }

//   const toModal = (item) => ({
//     id: item.id,
//     description: item.title || item.description,
//     contract_type: item.contract === 'Vente' ? 'vente' : (item.contract_type || 'location'),
//     price: item.price || item.prix,
//     superficie: Number(item.surface_m2) || item.surface || item.superficie,
//     nb_pieces: Number(item.nombre_de_chambres) || item.rooms || item.nb_pieces,
//     property_type: typeof item.property_type === 'object' ? item.property_type : { nom: item.type || item.property_type || item.property_type_name },
//     neighborhood: typeof item.neighborhood === 'object' ? item.neighborhood : { nom: item.quartier || (item.location || '').split(',')[0].trim() },
//     ville: item.ville || (typeof item.neighborhood === 'object' ? item.neighborhood?.ville?.nom : ''),
//     photo: item.photo || item.file_path,
//     photos: item.photos || [item.photo || item.file_path].filter(Boolean),
//     user: item.user || { id: item.user_id, name: item.user_name || 'Propriétaire', telephone: normalizePhone(item) },
//     user_id: item.user_id || item.user?.id,
//     user_type: item.user_type || item.user?.type || '',
//     commodities: item.commodities || item.amenities || [],
//     created_at: item.created_at || new Date().toISOString(),
//   })

//   return (
//     <section className="min-h-screen bg-gray-50 pt-24 pb-16 px-4 sm:px-6 md:px-8">
//       <div className="max-w-7xl mx-auto">
//         <div className="mb-10">
//           <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">Demandeur</span>
//           <h2 className="text-3xl font-bold text-gray-900 mt-1">Mes favoris</h2>
//           <p className="text-gray-500 mt-2">{favorites.length} annonce{favorites.length > 1 ? 's' : ''} sauvegardée{favorites.length > 1 ? 's' : ''}</p>
//         </div>

//         {loading ? (
//           <div className="text-center py-20">
//             <RefreshCw className="h-8 w-8 text-gray-300 mx-auto mb-4 animate-spin" />
//             <p className="text-gray-500">Chargement...</p>
//           </div>
//         ) : favorites.length === 0 ? (
//           <div className="text-center py-20">
//             <Heart className="h-12 w-12 text-gray-300 mx-auto mb-4" />
//             <p className="text-gray-500 text-lg">Aucune annonce favorite</p>
//             <Link to="/" className="btn bg-brand-green text-white border-none mt-4">Parcourir les annonces</Link>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
//             {favorites.map(item => {
//               const photoUrl = getListingPhoto(item)
//               const phone = normalizePhone(item)
//               const typeName = typeof item.property_type === 'object' ? item.property_type?.nom : (item.type || item.property_type || item.property_type_name)
//               const contractLabel = item.contract === 'Vente' ? 'Vente' : (item.contract_type === 'vente' ? 'Vente' : 'Location')
//               return (
//                 <div key={item.id} onClick={() => setSelectedListing(toModal(item))} className="card bg-white shadow-md border border-gray-100 rounded-xl overflow-hidden group hover:shadow-xl transition-all duration-300 cursor-pointer">
//                   <div className="relative aspect-video w-full overflow-hidden bg-gray-200">
//                     <img src={photoUrl} alt={item.title || item.description} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
//                     {item.badge && (
//                       <span className="absolute top-3 left-3 bg-brand-orange text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">{item.badge}</span>
//                     )}
//                     <span className={`absolute top-3 ${item.badge ? 'left-[5.5rem]' : 'left-3'} text-xs font-bold px-2.5 py-1 rounded-full shadow-sm ${getUserType(item) === 'Agence' ? 'bg-purple-500 text-white' : 'bg-blue-500 text-white'}`}>
//                       {getUserType(item)}
//                     </span>
//                     <button onClick={(e) => remove(item.id, e)} className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md">
//                       <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
//                       Supprimer
//                     </button>
//                   </div>
//                   <div className="p-4 flex flex-col justify-between flex-grow">
//                     <div className="flex justify-between items-center mb-2">
//                       <span className="bg-brand-green/10 text-brand-green text-xs font-semibold px-2.5 py-1 rounded">{typeName}</span>
//                       <span className="text-xs text-gray-400 font-medium">{contractLabel}</span>
//                     </div>
//                     <h3 className="font-bold text-gray-800 text-base line-clamp-1 group-hover:text-brand-green transition-colors">
//                       {item.title || item.description}
//                     </h3>
//                     <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
//                       <PinIcon /> {getNeighborhoodName(item)}
//                     </p>
//                     <div className="flex items-center gap-4 mt-4 pt-3 border-t border-gray-100 text-xs text-gray-600">
//                       {(Number(item.nombre_de_chambres) || item.rooms || item.nb_pieces) && <>
//                         <span className="font-bold text-gray-800">{Number(item.nombre_de_chambres) || item.rooms || item.nb_pieces}</span> pièce{(Number(item.nombre_de_chambres) || item.rooms || item.nb_pieces) > 1 ? 's' : ''} &middot;{' '}
//                       </>}
//                       <span><span className="font-bold text-gray-800">{Number(item.surface_m2) || item.surface || item.superficie}</span> m²</span>
//                     </div>
//                     {(item.commodities || item.amenities)?.length > 0 && (
//                       <div className="flex flex-wrap gap-1.5 mt-2">
//                         {(item.commodities || item.amenities || []).slice(0, 3).map((c, i) => {
//                           const slug = typeof c === 'string' ? c : (c.slug || c.nom)
//                           const labels = { cash_power_personnel: 'Électricité', cash_power_commun: 'Élec. Commune', eau_tde: 'Eau TDE', eau_forage: 'Eau Forage', parking: 'Parking', acces_facile: 'Accès facile' }
//                           return <span key={i} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{labels[slug] || slug}</span>
//                         })}
//                       </div>
//                     )}
//                     <div className="text-lg font-bold text-brand-green mt-2">{new Intl.NumberFormat('fr-FR').format(item.prix || item.price)} FCFA</div>
//                     <div className="flex gap-2 mt-3">
//                       <a href={`tel:${phone}`} onClick={e => e.stopPropagation()} className="btn btn-xs flex-1 gap-1 bg-brand-green text-white border-none hover:bg-brand-green/90">
//                         <Phone className="h-3.5 w-3.5" /> Appeler
//                       </a>
//                       <button onClick={e => { e.stopPropagation(); navigate('/compte?tab=chat', { state: { listing: toModal(item) } }) }} className="btn btn-xs gap-1 bg-blue-500 text-white border-none hover:bg-blue-600">
//                         <Send className="h-3.5 w-3.5" />
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               )
//             })}
//           </div>
//         )}

//         {selectedListing && (
//           <AnnonceDetail listing={selectedListing} onClose={() => setSelectedListing(null)} />
//         )}
//       </div>
//     </section>
//   )
// }

// export default Favoris

import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Heart, RefreshCw, Phone, Send, Trash2, MapPin, Home, Building } from 'lucide-react'
import { PHOTO_BASE } from '../api'
import { getFavorites, removeFavorite, onFavoritesChange } from '../utils/favorites'
import AnnonceDetail from '../components/AnnonceDetail'

/* ── Photo ──────────────────────────────────────────────────────────────── */
// Structure confirmée : listing.photos = [{ file_path: "listings/xxx.jpg" }]
const getPhoto = (listing) => {
  if (!listing) return null
  // Tableau de photos avec file_path
  const first = listing.photos?.[0]
  if (first?.file_path) {
    const fp = first.file_path
    return fp.startsWith('http') ? fp : `${PHOTO_BASE}/${fp}`
  }
  // Fallback champs directs
  const src = listing.photo || listing.file_path
  if (!src) return null
  return src.startsWith('http') ? src : `${PHOTO_BASE}/${src}`
}

/* ── Helpers ─────────────────────────────────────────────────────────────── */
const getPhone = (item) =>
  item.phone || item.telephone || item.phone_number ||
  item.user?.telephone || item.user?.phone ||
  item.user?.phone_number || item.user?.whatsapp_number || ''

const getNeighborhood = (item) =>
  item.neighborhood?.nom || item.quartier || item.location?.split(',')[0]?.trim() || ''

const getTypeName = (item) =>
  typeof item.property_type === 'object'
    ? item.property_type?.nom
    : (item.type || item.property_type || item.property_type_name || '')

const getContractLabel = (item) =>
  item.contract === 'Vente' || item.contract_type === 'vente' ? 'Vente' : 'Location'

const getUserType = (item) => {
  const t = item.user_type || item.user?.type || ''
  if (t === 'agency' || t === 'agence') return 'Agence'
  return 'Propriétaire'
}

const formatPrice = (item) =>
  new Intl.NumberFormat('fr-FR').format(Number(item.prix || item.price) || 0)

const AMENITY_LABELS = {
  cash_power_personnel: 'Électricité',
  cash_power_commun: 'Élec. commune',
  eau_tde: 'Eau TDE',
  eau_forage: 'Eau Forage',
  parking: 'Parking',
  acces_facile: 'Accès facile',
}

/* Convertit un listing brut vers le format AnnonceDetail */
const toModal = (item) => ({
  id: item.id,
  description: item.title || item.description,
  contract_type: item.contract === 'Vente' ? 'vente' : (item.contract_type || 'location'),
  price: item.price || item.prix,
  prix: item.prix || item.price,
  superficie: Number(item.surface_m2) || item.surface || item.superficie,
  nb_pieces: Number(item.nombre_de_chambres) || item.rooms || item.nb_pieces,
  property_type: typeof item.property_type === 'object'
    ? item.property_type
    : { nom: item.type || item.property_type || item.property_type_name },
  neighborhood: typeof item.neighborhood === 'object'
    ? item.neighborhood
    : { nom: item.quartier || (item.location || '').split(',')[0]?.trim() },
  ville: item.ville || item.neighborhood?.ville?.nom || '',
  photo: getPhoto(item),
  photos: item.photos || [item.photo || item.file_path].filter(Boolean),
  user: item.user || {
    id: item.user_id,
    name: item.user_name || 'Propriétaire',
    telephone: getPhone(item),
  },
  user_id: item.user_id || item.user?.id,
  user_type: item.user_type || item.user?.type || '',
  commodities: item.commodities || item.amenities || [],
  created_at: item.created_at || new Date().toISOString(),
})

/* ═══════════════════════════════════════════════════════════════════════
   Composant
═══════════════════════════════════════════════════════════════════════ */
const Favoris = () => {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [removingIds, setRemovingIds] = useState(new Set())
  const [selectedListing, setSelectedListing] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    let mounted = true
    const load = async () => {
      const data = await getFavorites()
      if (mounted) { setFavorites(data); setLoading(false) }
    }
    load()
    const unsub = onFavoritesChange(async () => {
      const data = await getFavorites()
      if (mounted) setFavorites([...data])
    })
    return () => { mounted = false; unsub() }
  }, [])

  const handleRemove = async (listingId, e) => {
    e.stopPropagation()
    if (removingIds.has(listingId)) return

    // Optimistic : retirer immédiatement de l'UI
    setFavorites(prev => prev.filter(f => f.id !== listingId))
    setRemovingIds(prev => new Set([...prev, listingId]))

    try {
      await removeFavorite(listingId)
    } catch {
      // Rollback si erreur
      const data = await getFavorites()
      setFavorites(data)
    } finally {
      setRemovingIds(prev => { const s = new Set(prev); s.delete(listingId); return s })
    }
  }

  /* ── Render ── */
  return (
    <section className="min-h-screen bg-gray-50 pt-24 pb-16 px-4 sm:px-6 md:px-8">
      <div className="max-w-7xl mx-auto">

        {/* En-tête */}
        <div className="mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">
            Demandeur
          </span>
          <h2 className="text-3xl font-bold text-gray-900 mt-1">Mes favoris</h2>
          {!loading && (
            <p className="text-gray-500 mt-2">
              {favorites.length} annonce{favorites.length > 1 ? 's' : ''} sauvegardée{favorites.length > 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Chargement */}
        {loading ? (
          <div className="text-center py-24">
            <RefreshCw className="h-8 w-8 text-gray-300 mx-auto mb-4 animate-spin" />
            <p className="text-gray-400">Chargement de vos favoris…</p>
          </div>

        ) : favorites.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="h-10 w-10 text-gray-300" />
            </div>
            <p className="text-gray-700 text-lg font-semibold mb-1">Aucune annonce favorite</p>
            <p className="text-gray-400 text-sm mb-6">
              Cliquez sur ♡ depuis la liste pour sauvegarder une annonce.
            </p>
            <Link to="/" className="btn bg-brand-green text-white border-none">
              Parcourir les annonces
            </Link>
          </div>

        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {favorites.map(item => {
              const photoUrl = getPhoto(item)
              const phone = getPhone(item)
              const isRemoving = removingIds.has(item.id)
              const rooms = Number(item.nombre_de_chambres) || item.rooms || item.nb_pieces || 0
              const surface = Number(item.surface_m2) || item.surface || item.superficie || 0
              const amenities = (item.commodities || item.amenities || []).slice(0, 3)

              return (
                <div
                  key={item.id}
                  onClick={() => !isRemoving && setSelectedListing(toModal(item))}
                  className={`bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden group hover:shadow-xl transition-all duration-300 ${isRemoving ? 'opacity-40 pointer-events-none' : 'cursor-pointer'}`}
                >
                  {/* Photo */}
                  <div className="relative aspect-video w-full overflow-hidden bg-gray-100">
                    {photoUrl ? (
                      <img
                        src={photoUrl}
                        alt={item.title || item.description}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Home className="h-10 w-10 text-gray-300" />
                      </div>
                    )}

                    {/* Badge type offreur */}
                    <span className={`absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${getUserType(item) === 'Agence' ? 'bg-purple-500 text-white' : 'bg-blue-500 text-white'}`}>
                      {getUserType(item) === 'Agence'
                        ? <><Building className="h-3 w-3" />Agence</>
                        : <><Home className="h-3 w-3" />Propriétaire</>
                      }
                    </span>

                    {/* Bouton supprimer */}
                    <button
                      onClick={(e) => handleRemove(item.id, e)}
                      disabled={isRemoving}
                      className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 bg-red-500 hover:bg-red-600 active:scale-95 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-md transition-all border-none cursor-pointer disabled:opacity-60"
                    >
                      {isRemoving
                        ? <><RefreshCw className="h-3.5 w-3.5 animate-spin" />Suppression…</>
                        : <><Trash2 className="h-3.5 w-3.5" />Retirer</>
                      }
                    </button>
                  </div>

                  {/* Contenu */}
                  <div className="p-4 flex flex-col gap-2">
                    {/* Type + contrat */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold bg-brand-green/10 text-brand-green px-2.5 py-1 rounded">
                        {getTypeName(item) || '—'}
                      </span>
                      <span className="text-xs text-gray-400 font-medium">
                        {getContractLabel(item)}
                      </span>
                    </div>

                    {/* Titre */}
                    <h3 className="font-bold text-gray-800 text-sm line-clamp-2 group-hover:text-brand-green transition-colors leading-snug">
                      {item.title || item.description || '—'}
                    </h3>

                    {/* Quartier */}
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                      {getNeighborhood(item) || '—'}
                    </p>

                    {/* Surface / pièces */}
                    <div className="flex items-center gap-3 text-xs text-gray-500 pt-2 border-t border-gray-100">
                      {rooms > 0 && (
                        <span><span className="font-bold text-gray-800">{rooms}</span> pièce{rooms > 1 ? 's' : ''}</span>
                      )}
                      {surface > 0 && (
                        <span><span className="font-bold text-gray-800">{surface}</span> m²</span>
                      )}
                    </div>

                    {/* Commodités */}
                    {amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {amenities.map((c, i) => {
                          const slug = typeof c === 'string' ? c : (c.slug || c.nom)
                          return (
                            <span key={i} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                              {AMENITY_LABELS[slug] || slug}
                            </span>
                          )
                        })}
                      </div>
                    )}

                    {/* Prix */}
                    <div className="text-lg font-bold text-brand-green">
                      {formatPrice(item)} <span className="text-xs font-normal text-gray-400">FCFA</span>
                    </div>

                    {/* Boutons action */}
                    <div className="flex gap-2 pt-1">
                      {phone ? (
                        <a
                          href={`tel:${phone}`}
                          onClick={e => e.stopPropagation()}
                          className="btn btn-xs flex-1 gap-1 bg-brand-green text-white border-none hover:bg-brand-green/90"
                        >
                          <Phone className="h-3.5 w-3.5" /> Appeler
                        </a>
                      ) : (
                        <span className="flex-1" />
                      )}
                      <button
                        onClick={e => {
                          e.stopPropagation()
                          navigate('/compte?tab=chat', { state: { listing: toModal(item) } })
                        }}
                        className="btn btn-xs gap-1 bg-blue-500 text-white border-none hover:bg-blue-600"
                        title="Envoyer un message"
                      >
                        <Send className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Modal détail */}
        {selectedListing && (
          <AnnonceDetail
            listing={selectedListing}
            onClose={() => setSelectedListing(null)}
          />
        )}
      </div>
    </section>
  )
}

export default Favoris
