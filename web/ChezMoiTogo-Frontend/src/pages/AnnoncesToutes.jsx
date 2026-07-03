import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { 
  Heart, Phone, Send, MapPin, ChevronLeft, ChevronRight, 
  Home, Search, Filter, X, Loader2, Sparkles, CheckCircle,
  Building2, Bed, Maximize, DollarSign, TrendingUp, User,
  Building, Store, Sofa, HomeIcon, Grid3x3, List,
  Eye, Clock, AlertCircle, Star, Users, Zap, Droplet, Car,
  Navigation, Bath, ArrowRight, ChevronDown
} from 'lucide-react'
import heroBg from '../assets/villa-cover.jpg'
import {
  getPropertyTypes, getNeighborhoods, getListings, getListingPhoto,
} from '../api'
import { generateBudgetOptions } from '../utils/budgetOptions'
import AnnonceDetail from '../components/AnnonceDetail'
import { toggleFavorite, isFavorite, onFavoritesChange } from '../utils/favorites'

const U = id => `https://images.unsplash.com/photo-${id}?w=600&h=400&fit=crop&auto=format`
const fallbackListings = [
  { id:1, title:'Villa F4 avec jardin',        type:'Villa',         contract:'Location', location:'Tokoin, Lomé',      rooms:4, surface:120, badge:'Nouveau',  price:250000,  photo:U('1613977257363-707ba9348227'), phone:'+22890123456', user_type:'owner'  },
  { id:2, title:'Appartement 2 pièces meublé', type:'Appartement',   contract:'Location', location:'Adidogomé, Lomé',   rooms:2, surface:55,  badge:'Vérifié',  price:120000,  photo:U('1502672260266-1c1ef2d93688'), phone:'+22898765432', user_type:'agency' },
  { id:3, title:'Chambre salon moderne',        type:'Chambre salon', contract:'Location', location:'Agoè, Lomé',        rooms:1, surface:30,  badge:null,       price:45000,   photo:U('1522771739017-7eb0a3f15ffb'), phone:'+22890112233', user_type:'owner'  },
  { id:4, title:'Terrain constructible 500m²',  type:'Terrain',       contract:'Vente',    location:'Baguida, Lomé',     rooms:null,surface:500,badge:'Promo',   price:8000000, photo:U('1500382017468-9049fed747ef'), phone:'+22890909090', user_type:'owner'  },
  { id:5, title:'Studio meublé centre-ville',   type:'Studio',        contract:'Location', location:'Tokoin, Lomé',      rooms:1, surface:28,  badge:'Nouveau',  price:75000,   photo:U('1536376072261-38c75010e6c9'), phone:'+22890404040', user_type:'agency' },
  { id:6, title:'Villa avec piscine',           type:'Villa',         contract:'Location', location:'Baguida, Lomé',     rooms:4, surface:200, badge:null,       price:500000,  photo:U('1600596542815-ffad4c1539a9'), phone:'+22890707070', user_type:'agency' },
  { id:7, title:'Boutique commerciale',         type:'Boutique',      contract:'Location', location:'Djidjolé, Lomé',    rooms:1, surface:30,  badge:null,       price:80000,   photo:U('1441986300917-64674bd600d8'), phone:'+22890303030', user_type:'owner'  },
  { id:8, title:'Appartement 3 pièces',         type:'Appartement',   contract:'Location', location:'Assivito, Lomé',    rooms:3, surface:100, badge:'Vérifié',  price:150000,  photo:U('1493809842364-78817add7ffb'), phone:'+22890505050', user_type:'agency' },
]

const propertyTypeIcons = {
  'Villa': Building2,
  'Appartement': Building,
  'Chambre salon': Sofa,
  'Studio': HomeIcon,
  'Terrain': MapPin,
  'Boutique': Store,
  'Maison': Home,
  'Duplex': Building2,
}

const getPropertyIcon = (type) => {
  const Icon = propertyTypeIcons[type]
  return Icon || Home
}

const normalizePhone = item => item.phone || item.phone_number || item.user?.telephone || item.user?.phone || item.user?.phone_number || item.user?.whatsapp_number || '+22800000000'
const getNeighborhoodName = item => {
  if (item.neighborhood?.nom) return item.neighborhood.nom
  if (item.location) return item.location.split(',')[0].trim()
  return ''
}
const getContractLabel = item => {
  const c = (item.contract_type || item.contract || '').toLowerCase()
  return c === 'vente' ? 'Vente' : 'Location'
}
const getPropertyTypeName = item =>
  typeof item.property_type === 'object'
    ? item.property_type?.nom
    : (item.type || item.property_type || '')
const getUserTypeLabel = item => {
  const t = item.user_type || item.user?.type || ''
  if (t === 'agency' || t === 'agence') return 'Agence'
  return 'Propriétaire'
}
const formatPrice = (price, contract) => {
  if (!price) return '—'
  const fmt = new Intl.NumberFormat('fr-FR').format(price)
  return contract === 'Vente' ? `${fmt} F` : `${fmt} F/mois`
}

function SkeletonCard({ delay = 0 }) {
  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="h-48 bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" />
      </div>
      <div className="p-4 space-y-3">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
        <div className="flex gap-2">
          <div className="h-3 bg-gray-200 rounded w-1/3" />
          <div className="h-3 bg-gray-200 rounded w-1/4" />
        </div>
        <div className="h-10 bg-gray-200 rounded-xl w-full" />
      </div>
    </div>
  )
}

function Pagination({ page, total, onChange }) {
  if (total <= 1) return null

  const pages = []
  const delta = 1
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= page - delta && i <= page + delta)) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '…') {
      pages.push('…')
    }
  }

  return (
    <nav className="flex items-center justify-center gap-1.5 mt-10 flex-wrap" aria-label="Navigation des pages">
      <button
        className={`min-w-[38px] h-[38px] rounded-xl border-2 border-gray-200 bg-white text-gray-600 text-xs font-semibold flex items-center justify-center px-2.5 transition-all duration-200 ${
          page === 1 
            ? 'opacity-30 cursor-not-allowed' 
            : 'hover:border-[#068374] hover:text-[#068374] hover:bg-[#E6F2ED] cursor-pointer hover:shadow-md hover:-translate-y-0.5'
        }`}
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label="Page précédente"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
      </button>

      {pages.map((p, i) =>
        p === '…'
          ? <span key={`dot-${i}`} className="text-gray-400 text-xs px-0.5 leading-[38px]">…</span>
          : <button
              key={p}
              className={`min-w-[38px] h-[38px] rounded-xl text-xs font-semibold flex items-center justify-center px-2.5 transition-all duration-200 ${
                p === page 
                  ? 'bg-gradient-to-r from-[#068374] to-[#0a9e8a] text-white shadow-lg shadow-[#068374]/30' 
                  : 'border-2 border-gray-200 bg-white text-gray-600 hover:border-[#068374] hover:text-[#068374] hover:bg-[#E6F2ED] cursor-pointer hover:shadow-md hover:-translate-y-0.5'
              }`}
              onClick={() => onChange(p)}
              aria-current={p === page ? 'page' : undefined}
            >
              {p}
            </button>
      )}

      <button
        className={`min-w-[38px] h-[38px] rounded-xl border-2 border-gray-200 bg-white text-gray-600 text-xs font-semibold flex items-center justify-center px-2.5 transition-all duration-200 ${
          page === total 
            ? 'opacity-30 cursor-not-allowed' 
            : 'hover:border-[#068374] hover:text-[#068374] hover:bg-[#E6F2ED] cursor-pointer hover:shadow-md hover:-translate-y-0.5'
        }`}
        onClick={() => onChange(page + 1)}
        disabled={page === total}
        aria-label="Page suivante"
      >
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </nav>
  )
}

function Card({ item, onSelect, onChat, delay = 0 }) {
  const [faved, setFaved] = useState(() => isFavorite(item.id))
  const Icon = getPropertyIcon(item.type || item.property_type?.nom)
  
  useEffect(() => {
    setFaved(isFavorite(item.id))
    return onFavoritesChange(() => setFaved(isFavorite(item.id)))
  }, [item.id])

  const handleFav = async e => {
    e.stopPropagation()
    setFaved(await toggleFavorite(item))
  }

  const phone     = normalizePhone(item)
  const contract  = getContractLabel(item)
  const userLabel = getUserTypeLabel(item)
  const title     = item.title || item.description || 'Annonce sans titre'
  const price     = item.prix || item.price
  const location  = getNeighborhoodName(item)
  const typeName  = getPropertyTypeName(item)
  const photo     = getListingPhoto(item)
  const rooms     = Number(item.nombre_de_chambres) || item.rooms || item.nb_pieces
  const surface   = Number(item.surface_m2) || item.surface || item.superficie

  return (
    <article
      className="group bg-white rounded-2xl border border-gray-100 overflow-hidden cursor-pointer transition-all duration-500 hover:shadow-[0_20px_60px_rgba(26,107,74,0.15),0_8px_20px_rgba(0,0,0,0.06)] hover:-translate-y-2 hover:border-[#1A6B4A]/20"
      style={{ animation: 'fadeUp 0.5s ease both', animationDelay: `${delay}ms` }}
      onClick={() => onSelect(item)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onSelect(item)}
    >
      {/* image */}
      <div className="relative h-48 bg-gradient-to-br from-[#E6F2ED] to-[#F0EBE1] overflow-hidden">
        {photo ? (
          <img
            src={photo}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Icon className="h-12 w-12 text-gray-300" />
          </div>
        )}

        {/* badges overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-[2]">
          {item.badge && (
            <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-lg backdrop-blur-sm leading-none shadow-lg ${
              item.badge === 'Nouveau' ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white' :
              item.badge === 'Vérifié' ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white' :
              item.badge === 'Promo' ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white' :
              'bg-gray-800 text-white'
            }`}>
              {item.badge === 'Nouveau' && <Sparkles className="h-3 w-3" />}
              {item.badge === 'Vérifié' && <CheckCircle className="h-3 w-3" />}
              {item.badge === 'Promo' && <TrendingUp className="h-3 w-3" />}
              {item.badge}
            </span>
          )}
          <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-lg backdrop-blur-sm leading-none shadow-lg ${
            userLabel === 'Agence' 
              ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white' 
              : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
          }`}>
            {userLabel === 'Agence' ? <Building className="h-3 w-3" /> : <User className="h-3 w-3" />}
            {userLabel}
          </span>
        </div>

        {/* fav button */}
        <button
          className={`absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-md border border-white/60 cursor-pointer flex items-center justify-center transition-all duration-300 shadow-lg z-[2] ${
            faved 
              ? 'text-red-500 bg-white scale-110' 
              : 'text-gray-400 hover:scale-110 hover:bg-white'
          }`}
          onClick={handleFav}
          aria-label={faved ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        >
          <Heart className={`h-4 w-4 ${faved ? 'fill-current' : ''}`} />
        </button>

        {/* type overlay */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-sm text-white text-[10px] font-semibold">
          <Icon className="h-3 w-3" />
          {typeName}
        </div>

        {/* price on image */}
        {price && (
          <div className="absolute bottom-3 right-3 px-2.5 py-1.5 rounded-xl bg-white/95 backdrop-blur-sm shadow-lg ">
            <span className="text-sm font-bold text-[#068374] ">
              {formatPrice(price, contract)}
            </span>
          </div>
        )}
      </div>

      {/* content */}
      <div className="p-4">
        <h3 className="text-sm font-bold text-gray-900 leading-snug line-clamp-1 mb-1 group-hover:text-[#1A6B4A] transition-colors duration-300">
          {title}
        </h3>

        <p className="flex items-center gap-1 text-xs text-gray-500 mb-2">
          <MapPin className="h-3 w-3 text-[#1A6B4A] shrink-0" />
          <span className="truncate">{location || '—'}</span>
        </p>

        <div className="flex items-center gap-3 py-2 border-t border-gray-50 mb-2">
          {rooms && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <Bed className="h-3.5 w-3.5 text-gray-400" />
              <span className="font-semibold text-gray-800">{rooms}</span>
              <span className="text-gray-400">pièce{rooms > 1 ? 's' : ''}</span>
            </div>
          )}
          {surface && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <Maximize className="h-3.5 w-3.5 text-gray-400" />
              <span className="font-semibold text-gray-800">{surface}</span>
              <span className="text-gray-400">m²</span>
            </div>
          )}
        </div>

        {(item.commodities || item.amenities)?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {(item.commodities || item.amenities || []).slice(0, 3).map((c, i) => {
              const slug = typeof c === 'string' ? c : (c.slug || c.nom)
              const labels = { 
                cash_power_personnel: '⚡ Élec.', 
                cash_power_commun: '⚡ Comm.', 
                eau_tde: '💧 Eau TDE', 
                eau_forage: '💧 Forage', 
                parking: '🅿️ Parking', 
                acces_facile: '🚗 Accès' 
              }
              return (
                <span key={i} className="text-[10px] font-medium bg-gray-50 text-gray-600 px-2 py-0.5 rounded-md border border-gray-100">
                  {labels[slug] || slug}
                </span>
              )
            })}
          </div>
        )}

        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-50">
          <a
            href={`tel:${phone}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 rounded-xl text-xs font-bold cursor-pointer no-underline border-none px-3 whitespace-nowrap transition-all bg-gradient-to-r from-[#068374] to-[#0a9e8a] text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 hover:shadow-[#068374]/30"
            onClick={e => e.stopPropagation()}
            aria-label={`Appeler au ${phone}`}
          >
            <Phone className="h-3 w-3" /> Appeler
          </a>
          <button
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl text-xs font-bold cursor-pointer border-none transition-all shrink-0 bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 hover:shadow-blue-500/30"
            onClick={e => { e.stopPropagation(); onChat(item) }}
            aria-label="Ouvrir le chat"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  )
}

const PER_PAGE_DESKTOP = 8
const PER_PAGE_MOBILE  = 4

const AnnoncesToutes = () => {
  const navigate = useNavigate()

  const [listings, setListings]           = useState([])
  const [loading, setLoading]             = useState(true)
  const [page, setPage]                   = useState(1)
  const [propertyTypes, setPropertyTypes] = useState([])
  const [neighborhoods, setNeighborhoods] = useState([])
  const [budgetOpts, setBudgetOpts]       = useState([])
  const [selectedListing, setSelectedListing] = useState(null)
  const [filters, setFilters] = useState({
    property_type_id: '',
    neighborhood_id:  '',
    contract_type:    '',
    budget_max:       '',
  })
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  const perPage = typeof window !== 'undefined' && window.innerWidth < 640
    ? PER_PAGE_MOBILE : PER_PAGE_DESKTOP

  useEffect(() => {
    getPropertyTypes().then(setPropertyTypes).catch(() => {})
    getNeighborhoods().then(setNeighborhoods).catch(() => {})
  }, [])

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setPage(1)
  }

  const clearFilters = () => {
    setFilters({
      property_type_id: '',
      neighborhood_id:  '',
      contract_type:    '',
      budget_max:       '',
    })
    setPage(1)
  }

  const hasActiveFilters = Object.values(filters).some(v => v !== '')

  const applyLocalFilters = items => {
    let filtered = [...items]
    if (filters.property_type_id) {
      const target = propertyTypes.find(t => t.id == filters.property_type_id)?.nom
      filtered = filtered.filter(item =>
        item.property_type?.id == filters.property_type_id ||
        (item.property_type?.nom || item.type) === target
      )
    }
    if (filters.neighborhood_id) {
      const target = neighborhoods.find(n => n.id == filters.neighborhood_id)?.nom || ''
      filtered = filtered.filter(item =>
        item.neighborhood?.id == filters.neighborhood_id ||
        getNeighborhoodName(item) === target
      )
    }
    if (filters.contract_type) {
      filtered = filtered.filter(item => {
        const c = (item.contract_type || item.contract || '').toLowerCase()
        return c === filters.contract_type.toLowerCase()
      })
    }
    if (filters.budget_max) {
      filtered = filtered.filter(item => (item.prix || item.price) <= parseInt(filters.budget_max))
    }
    return filtered
  }

  useEffect(() => {
    setPage(1)
    setLoading(true)
    const params = {}
    if (filters.property_type_id) params.property_type_id = filters.property_type_id
    if (filters.neighborhood_id)  params.neighborhood_id  = filters.neighborhood_id
    if (filters.contract_type)    params.contract_type    = filters.contract_type
    if (filters.budget_max)       params.budget_max       = filters.budget_max
    getListings(params)
      .then(data => {
        const active = params.property_type_id || params.neighborhood_id ||
                       params.contract_type || params.budget_max
        const source = data?.length > 0 ? data : fallbackListings
        setListings(active ? applyLocalFilters(source) : source)
        if (data?.length > 0) setBudgetOpts(generateBudgetOptions(data))
      })
      .catch(() => setListings(applyLocalFilters(fallbackListings)))
      .finally(() => setLoading(false))
  }, [filters])

  const totalPages = Math.max(1, Math.ceil(listings.length / perPage))
  const paginated  = listings.slice((page - 1) * perPage, page * perPage)

  const toModal = item => ({
    id: item.id,
    description: item.title || item.description,
    contract_type: item.contract === 'Vente' ? 'vente' : (item.contract_type || 'location'),
    price: item.prix || item.price,
    superficie: Number(item.surface_m2) || item.surface || item.superficie,
    nb_pieces: Number(item.nombre_de_chambres) || item.rooms || item.nb_pieces,
    property_type: typeof item.property_type === 'object'
      ? item.property_type : { nom: item.type || item.property_type },
    neighborhood: typeof item.neighborhood === 'object'
      ? item.neighborhood : { nom: (item.location || '').split(',')[0].trim() },
    ville: typeof item.neighborhood === 'object'
      ? item.neighborhood?.nom : (item.location || '').split(', ')[1],
    photo: item.photo || item.file_path,
    photos: item.photos || [item.photo || item.file_path].filter(Boolean),
    user: item.user || { id: item.user_id, name: 'Propriétaire', telephone: normalizePhone(item) },
    user_id: item.user_id || item.user?.id,
    user_type: item.user_type || item.user?.type || '',
    commodities: item.commodities || item.amenities || [],
    created_at: item.created_at || new Date().toISOString(),
  })

  return (
    <div className="font-sans">

      {/* ── hero ── */}
      <header
        className="relative overflow-hidden px-6 py-6 pb-[72px]"
        style={{
          background: `url("${heroBg}") center center / cover no-repeat, #032824`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[rgba(3,40,36,0.92)] via-[rgba(3,40,36,0.75)] to-[rgba(3,40,36,0.95)] backdrop-blur-[2px] pointer-events-none" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="max-w-[1200px] mx-auto relative z-10">
          <Link to="/" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-semibold no-underline transition-all duration-300 hover:bg-white/20 hover:scale-105 backdrop-blur-sm mb-7 group">
            <ChevronLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1" /> Retour à l'accueil
          </Link>
          <p className="flex items-center gap-2 text-[10px] font-extrabold tracking-[0.22em] uppercase text-[#D4722A] mb-2.5 before:content-[''] before:w-[18px] before:h-0.5 before:bg-[#D4722A] before:rounded-sm">
            <Sparkles className="h-3 w-3" />
            Catalogue complet
          </p>
          <h1 className="text-[clamp(28px,5vw,46px)] font-black tracking-tight text-white leading-[1.05] m-0 mb-3">
            Toutes les <span className="text-[#D4722A]">annonces</span>
          </h1>
          <p className="text-sm text-white/65 font-normal leading-relaxed max-w-[440px] m-0">
            Parcourez l'ensemble des biens disponibles à Lomé et ses environs.
          </p>
        </div>
      </header>

      {/* ── body ── */}
      <div className="bg-[#F4F6F5] min-h-[60vh]">
        <div className="max-w-[1200px] mx-auto px-5 pb-20">

          {/* filtres */}
          <div className={`bg-white border border-gray-200 rounded-2xl p-5 mb-7 shadow-sm transition-all duration-300 ${hasActiveFilters ? 'border-[#068374]/30 shadow-[0_4px_20px_rgba(6,131,116,0.08)]' : ''}`} role="search" aria-label="Filtrer les annonces">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-[#068374]" />
                <span className="text-sm font-semibold text-gray-700">Filtres</span>
                {hasActiveFilters && (
                  <span className="text-[10px] font-bold bg-[#068374] text-white px-2 py-0.5 rounded-full">
                    {Object.values(filters).filter(v => v !== '').length}
                  </span>
                )}
              </div>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-red-500 transition-colors duration-200"
                >
                  <X className="h-3 w-3" /> Effacer
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 max-sm:grid-cols-1 max-[900px]:grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2.5 max-sm:gap-2">
              <select
                className="h-11 px-3.5 pr-9 border-2 border-gray-200 rounded-xl text-xs font-medium text-gray-600 bg-white outline-none cursor-pointer w-full appearance-none transition-all focus:border-[#068374] focus:shadow-[0_0_0_3px_rgba(6,131,116,0.1)] hover:border-gray-300"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 12px center',
                }}
                value={filters.property_type_id}
                onChange={e => updateFilter('property_type_id', e.target.value)}
                aria-label="Type de bien"
              >
                <option value="">🏠 Type de bien</option>
                {propertyTypes.map(t => (
                  <option key={t.id} value={t.id}>{t.nom}</option>
                ))}
              </select>

              <select
                className="h-11 px-3.5 pr-9 border-2 border-gray-200 rounded-xl text-xs font-medium text-gray-600 bg-white outline-none cursor-pointer w-full appearance-none transition-all focus:border-[#068374] focus:shadow-[0_0_0_3px_rgba(6,131,116,0.1)] hover:border-gray-300"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 12px center',
                }}
                value={filters.neighborhood_id}
                onChange={e => updateFilter('neighborhood_id', e.target.value)}
                aria-label="Quartier"
              >
                <option value="">📍 Quartier</option>
                {neighborhoods.map(n => (
                  <option key={n.id} value={n.id}>{n.nom}</option>
                ))}
              </select>

              <select
                className="h-11 px-3.5 pr-9 border-2 border-gray-200 rounded-xl text-xs font-medium text-gray-600 bg-white outline-none cursor-pointer w-full appearance-none transition-all focus:border-[#068374] focus:shadow-[0_0_0_3px_rgba(6,131,116,0.1)] hover:border-gray-300"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 12px center',
                }}
                value={filters.contract_type}
                onChange={e => updateFilter('contract_type', e.target.value)}
                aria-label="Type de contrat"
              >
                <option value="">📄 Type de contrat</option>
                <option value="location">🏠 Location</option>
                <option value="vente">💰 Vente</option>
              </select>

              <select
                className="h-11 px-3.5 pr-9 border-2 border-gray-200 rounded-xl text-xs font-medium text-gray-600 bg-white outline-none cursor-pointer w-full appearance-none transition-all focus:border-[#068374] focus:shadow-[0_0_0_3px_rgba(6,131,116,0.1)] hover:border-gray-300"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 12px center',
                }}
                value={filters.budget_max}
                onChange={e => updateFilter('budget_max', e.target.value)}
                aria-label="Budget maximum"
              >
                <option value="">💰 Budget max</option>
                {budgetOpts.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* meta */}
          {!loading && listings.length > 0 && (
            <div className="flex items-center justify-between mb-[18px] gap-3 flex-wrap">
              <p className="text-xs text-gray-500 font-medium flex items-center gap-2">
                <Search className="h-3.5 w-3.5 text-[#068374]" />
                <strong className="text-gray-900 font-bold">{listings.length}</strong> annonce{listings.length > 1 ? 's' : ''} trouvée{listings.length > 1 ? 's' : ''}
                {totalPages > 1 && (
                  <span className="text-gray-400">— page {page} sur {totalPages}</span>
                )}
              </p>
              {hasActiveFilters && (
                <span className="text-[10px] text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">
                  {Object.values(filters).filter(v => v !== '').length} filtre{Object.values(filters).filter(v => v !== '').length > 1 ? 's' : ''} actif{Object.values(filters).filter(v => v !== '').length > 1 ? 's' : ''}
                </span>
              )}
            </div>
          )}

          {/* contenu */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[0, 1, 2, 3, 4, 5].map(i => <SkeletonCard key={i} delay={i * 80} />)}
            </div>
          ) : listings.length === 0 ? (
            <div className="text-center py-20 px-6">
              <div className="w-[72px] h-[72px] bg-gradient-to-br from-[#E6F2ED] to-[#F0EBE1] rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-[rgba(26,107,74,0.1)]">
                <Search className="h-7 w-7 text-[#068374]" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 m-0 mb-2">Aucune annonce trouvée</h3>
              <p className="text-sm text-gray-500 m-0">Modifiez vos critères de recherche pour voir plus de résultats.</p>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#068374] text-white text-sm font-semibold hover:bg-[#056654] transition-all duration-300"
                >
                  <X className="h-4 w-4" /> Effacer les filtres
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {paginated.map((item, i) => (
                  <Card
                    key={item.id}
                    item={item}
                    delay={i * 60}
                    onSelect={it => setSelectedListing(toModal(it))}
                    onChat={it => navigate('/compte?tab=chat', { state: { listing: toModal(it) } })}
                  />
                ))}
              </div>

              <Pagination
                page={page}
                total={totalPages}
                onChange={p => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
              />
            </>
          )}
        </div>
      </div>

      {selectedListing && (
        <AnnonceDetail listing={selectedListing} onClose={() => setSelectedListing(null)} />
      )}
    </div>
  )
}

export default AnnoncesToutes