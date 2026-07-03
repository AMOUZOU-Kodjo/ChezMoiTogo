import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getListings } from '../api'
import ListingCard from '../components/ListingCard'
import { applyLocalFilters, getContract } from '../utils/listing'

const U = (id) => `https://images.unsplash.com/photo-${id}?w=400&h=300&fit=crop&auto=format`

const fallbackListings = [
  { id: 1, title: 'Villa F4 avec jardin', type: 'Villa', contract: 'Location', location: 'Tokoin, Lomé', rooms: 4, surface: 120, badge: 'Nouveau', price: 250000, photo: U('1613977257363-707ba9348227'), phone: '+22890123456', user_type: 'owner' },
  { id: 2, title: 'Appartement 2 pièces meublé', type: 'Appartement', contract: 'Location', location: 'Adidogomé, Lomé', rooms: 2, surface: 55, badge: 'Vérifié', price: 120000, photo: U('1502672260266-1c1ef2d93688'), phone: '+22898765432', user_type: 'agency' },
  { id: 3, title: 'Chambre salon moderne', type: 'Chambre salon', contract: 'Location', location: 'Agoè, Lomé', rooms: 1, surface: 30, badge: null, price: 45000, photo: U('1522771739017-7eb0a3f15ffb'), phone: '+22890112233', user_type: 'owner' },
  { id: 4, title: 'Terrain constructible 500m²', type: 'Terrain', contract: 'Vente', location: 'Baguida, Lomé', rooms: null, surface: 500, badge: 'Promo', price: 8000000, photo: U('1500382017468-9049fed747ef'), phone: '+22890909090', user_type: 'owner' },
  { id: 5, title: 'Studio meublé centre-ville', type: 'Studio', contract: 'Location', location: 'Tokoin, Lomé', rooms: 1, surface: 28, badge: 'Nouveau', price: 75000, photo: U('1536376072261-38c75010e6c9'), phone: '+22890404040', user_type: 'agency' },
  { id: 6, title: 'Villa avec piscine', type: 'Villa', contract: 'Location', location: 'Baguida, Lomé', rooms: 4, surface: 200, badge: null, price: 500000, photo: U('1600596542815-ffad4c1539a9'), phone: '+22890707070', user_type: 'agency' },
  { id: 7, title: 'Boutique commerciale', type: 'Boutique', contract: 'Location', location: 'Djidjolé, Lomé', rooms: 1, surface: 30, badge: null, price: 80000, photo: U('1441986300917-64674bd600d8'), phone: '+22890303030', user_type: 'owner' },
  { id: 8, title: 'Appartement 3 pièces', type: 'Appartement', contract: 'Location', location: 'Assivito, Lomé', rooms: 3, surface: 100, badge: 'Vérifié', price: 150000, photo: U('1493809842364-78817add7ffb'), phone: '+22890505050', user_type: 'agency' },
]

const Annonces = ({ filters = {}, onSelect }) => {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    const load = async () => {
      try {
        const params = {
          property_type_id: filters.property_type_id,
          neighborhood_id: filters.neighborhood_id,
          contract_type: filters.contract_type,
          budget_max: filters.budget_max,
        }
        const data = await getListings(params)
        if (cancelled) return
        const hasFilters = filters.property_type_id || filters.neighborhood_id || filters.contract_type || filters.budget_max
        const source = (data && data.length > 0) ? data : fallbackListings
        setListings(hasFilters ? applyLocalFilters(source, filters) : source)
      } catch {
        if (!cancelled) setListings(applyLocalFilters(fallbackListings, filters))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [filters.property_type_id, filters.neighborhood_id, filters.contract_type, filters.budget_max])

  const locationItems = listings.filter(i => getContract(i) === 'location')
  const venteItems = listings.filter(i => getContract(i) === 'vente')
  const activeItems = activeTab === 'all' ? listings : activeTab === 'location' ? locationItems : venteItems

  const CarouselRow = ({ items, title }) => {
    const count = items.length
    if (count === 0) return null
    const cardWidth = 280
    const gap = 24
    const setWidth = count * (cardWidth + gap)
    const speed = Math.max(20, count * 6)
    return (
      <div className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800">{title}</h3>
          <span className="text-sm text-gray-400">{count} annonce{count > 1 ? 's' : ''}</span>
        </div>
        <div className="overflow-hidden" style={{ maskImage: 'linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)' }}>
          <div className="carousel-track" style={{ animationDuration: `${speed}s`, '--set-width': `${setWidth}px` }}>
            {[...items, ...items].map((item, idx) => (
              <ListingCard key={`${item.id}-${title}-${idx}`} item={item} onSelect={onSelect} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <section id="annonces" className="bg-gray-50 pt-24 pb-16 px-4 sm:px-6 md:px-8 min-h-screen">
      <style>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(calc(var(--set-width, -2000px) * -1)); }
        }
        .carousel-track {
          display: flex;
          gap: 1.5rem;
          width: max-content;
          animation: scroll 30s linear infinite;
        }
        .carousel-track:hover {
          animation-play-state: paused;
        }
      `}</style>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">Sélection du moment</span>
            <h2 className="text-3xl font-bold text-gray-900 mt-1">Annonces récentes à Lomé</h2>
            <p className="text-gray-500 mt-2">Des biens vérifiés, publiés directement par les propriétaires.</p>
          </div>
          {listings.length > 0 && (
            <Link to="/annonces" className="mt-4 md:mt-0 inline-flex items-center gap-2 font-semibold text-brand-green hover:underline">
              Voir toutes les annonces →
            </Link>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <span className="loading loading-spinner loading-lg text-brand-green"></span>
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            Aucune annonce trouvée pour ces critères.
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-8 flex-wrap">
              {['all', 'location', 'vente'].map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer border-none ${activeTab === tab ? 'bg-brand-green text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}>
                  {tab === 'all' ? 'Toutes' : tab === 'location' ? 'Locations' : 'Ventes'}
                </button>
              ))}
            </div>
            {activeTab === 'all' ? (
              <>
                <CarouselRow items={locationItems} title="Locations" />
                <CarouselRow items={venteItems} title="Ventes" />
              </>
            ) : (
              <div className="overflow-hidden" style={{ maskImage: 'linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)' }}>
                <div className="carousel-track" style={{ animationDuration: `${Math.max(20, activeItems.length * 6)}s`, '--set-width': `${activeItems.length * (280 + 24)}px` }}>
                  {[...activeItems, ...activeItems].map((item, idx) => (
                    <ListingCard key={`${item.id}-${idx}`} item={item} onSelect={onSelect} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}

      </div>
    </section>
  )
}

export default Annonces
