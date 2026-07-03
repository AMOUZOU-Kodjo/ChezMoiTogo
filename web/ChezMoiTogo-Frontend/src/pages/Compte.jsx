import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import {
  Heart, Bell, Mail, MapPin, Trash2, Clock,
  Home, MessageSquare, User as UserIcon, LogOut, Settings,
  CheckCircle, AlertCircle, Eye, EyeOff, Camera, Menu, X, ChevronLeft, LoaderCircle,
  ChevronLeft as ChevronLeftIcon, ChevronRight as ChevronRightIcon,
} from 'lucide-react'
import { getListingPhoto, getMyListings, hideListing, updateProfile, updateProfilePhoto } from '../api'
import { getFavorites, removeFavorite } from '../utils/favorites'
import AnnonceDetail from '../components/AnnonceDetail'
import useAuth from '../hooks/useAuth'
import { useNotifications } from '../contexts/NotificationContext'
import Chat from './Chat'

const tabs = [
  { id: 'profil', label: 'Mon profil', icon: Settings },
  { id: 'annonces', label: 'Mes annonces', icon: Home },
  { id: 'favoris', label: 'Mes favoris', icon: Heart },
  { id: 'alertes', label: 'Mes alertes', icon: Bell },
  { id: 'chat', label: 'Messages', icon: MessageSquare },
]

const contractLabels = { location: 'Location', vente: 'Vente' }
const budgetLabels = {
  '50000': '50 000 F', '100000': '100 000 F', '200000': '200 000 F',
  '500000': '500 000 F', '1000000': '1 000 000 F', '5000000': '5 000 000 F',
}

const roleLabel = (u) => {
  if (!u) return ''
  const t = u.user_type || u.type || u.role || ''
  if (t === 'agency' || t === 'agence') return 'Agence'
  if (t === 'offreur' || t === 'proprietaire' || t === 'owner') return 'Propriétaire'
  if (t === 'particulier') return 'Particulier'
  if (t === 'demandeur') return 'Demandeur'
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : ''
}

function useToast() {
  const [toast, setToast] = useState({ msg: '', type: '', show: false })
  const timer = useRef(null)
  const showToast = useCallback((msg, type = 'success') => {
    clearTimeout(timer.current)
    setToast({ msg, type, show: true })
    timer.current = setTimeout(() => setToast(t => ({ ...t, show: false })), 3200)
  }, [])
  return { toast, showToast }
}

function getProfileScore(user) {
  if (!user) return 0
  let s = 0
  if (user.prenom || user.name) s += 35
  if (user.nom) s += 35
  if (user.email) s += 30
  return s
}

function RingProgress({ pct }) {
  const r = 30, circ = 2 * Math.PI * r
  return (
    <svg width="72" height="72" className="absolute -inset-2 -rotate-90">
      <circle cx="36" cy="36" r={r} fill="none" stroke="#E5E7EB" strokeWidth="3" />
      <circle
        cx="36" cy="36" r={r} fill="none"
        stroke="url(#ringG)" strokeWidth="3" strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={circ - (circ * pct) / 100}
        style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.22,.61,.36,1)' }}
      />
      <defs>
        <linearGradient id="ringG" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1A6B4A" />
          <stop offset="100%" stopColor="#2E9E6B" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function FavCard({ item, onOpen, onDelete, delay = 0 }) {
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

function AlertCard({ sub, onDelete, delay = 0 }) {
  const contractLabel = contractLabels[sub.contract_type] || sub.contract_type || null
  const budgetLabel = budgetLabels[sub.budget_max] || sub.budget_max || null
  return (
    <div
      className="group bg-white rounded-2xl border border-gray-100 overflow-hidden cursor-default transition-all duration-500 hover:shadow-[0_20px_60px_rgba(26,107,74,0.15),0_8px_20px_rgba(0,0,0,0.06)] hover:-translate-y-2 hover:border-[#1A6B4A]/20"
      style={{ animation: 'fadeUp 0.5s ease both', animationDelay: `${delay}ms` }}
    >
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#E6F2ED] to-[#D1E8DC] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
              <Bell size={18} className="text-[#1A6B4A]" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{sub.email}</p>
              <p className="flex items-center gap-1 text-[11px] text-gray-400 mt-0.5">
                <Clock size={10} />
                {sub.created_at
                  ? `Créée le ${new Date(sub.created_at).toLocaleDateString('fr-FR')}`
                  : 'Date inconnue'}
              </p>
            </div>
          </div>
          <button
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-transparent text-gray-300 border-none cursor-pointer transition-all duration-300 hover:bg-red-50 hover:text-red-500 hover:scale-110 text-red-500 opacity-100 group-hover:opacity-100"
            onClick={onDelete}
            title="Supprimer l'alerte"
          >
            <Trash2 size={14} />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-3">
          {contractLabel && (
            <span className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border border-green-200 shadow-xs">
              {contractLabel}
            </span>
          )}
          {sub.property_type_id && (
            <span className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border border-blue-200 shadow-xs">
              Type #{sub.property_type_id}
            </span>
          )}
          {sub.neighborhood_id && (
            <span className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-gradient-to-r from-purple-50 to-violet-50 text-purple-700 border border-purple-200 shadow-xs">
              Quartier #{sub.neighborhood_id}
            </span>
          )}
          {budgetLabel && (
            <span className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 text-amber-700 border border-amber-200 shadow-xs">
              ≤ {budgetLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

function SidebarNav({ tab, setTab, counts, user, displayName, profileScore, profilePhoto, isAuthenticated, logout, onNavClick }) {
  const navClick = (fn) => { fn(); onNavClick?.() }

  return (
    <>
      {isAuthenticated && (
        <div className="p-6 pb-4 text-center border-b border-gray-100">
          <div className="relative inline-flex mb-3">
            <RingProgress pct={profileScore} />
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#1A6B4A] to-[#2E9E6B] flex items-center justify-center overflow-hidden">
              {profilePhoto
                ? <img src={profilePhoto} alt="" className="w-full h-full object-cover" />
                : <UserIcon size={20} className="text-white" />}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full" />
          </div>
          <p className="font-semibold text-sm text-gray-900 truncate">{displayName}</p>
          {user?.email && <p className="text-xs text-gray-500 truncate mt-0.5">{user.email}</p>}
          <div className="flex justify-between text-[10px] text-gray-400 mt-3">
            <span>Profil complété</span>
            <span>{profileScore}%</span>
          </div>
          <div className="h-1 bg-gray-100 rounded-full mt-1">
            <div className="h-full rounded-full bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] transition-all duration-700" style={{ width: `${profileScore}%` }} />
          </div>
        </div>
      )}
      <div className="flex-1 overflow-y-auto py-2">
        <p className="px-5 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">Navigation</p>
        {tabs.map(t => (
          <button
            key={t.id}
            className={`w-full flex items-center gap-2.5 px-5 py-2.5 text-left text-sm font-medium bg-transparent border-none cursor-pointer transition-colors hover:bg-gray-50 hover:text-gray-900 ${tab === t.id ? 'bg-[#E6F2ED] text-[#1A6B4A] font-semibold' : 'text-gray-600'}`}
            onClick={() => navClick(() => setTab(t.id))}
          >
            <t.icon className={`w-4 h-4 ${tab === t.id ? 'text-[#1A6B4A]' : 'text-gray-400'}`} />
            {t.label}
            {counts[t.id] > 0 && (
              <span className="ml-auto bg-[#1A6B4A] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-normal">{counts[t.id]}</span>
            )}
          </button>
        ))}
        <div className="h-px bg-gray-100 mx-4 my-2" />
        <Link to="/" className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium text-gray-600 no-underline transition-colors hover:bg-gray-50 hover:text-gray-900" onClick={() => onNavClick?.()}>
          <Home size={14} className="text-gray-400" /> Accueil
        </Link>
        {isAuthenticated && (
          <>
            <div className="h-px bg-gray-100 mx-4 my-2" />
            <button className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium text-gray-600 bg-transparent border-none w-full text-left cursor-pointer transition-colors hover:bg-gray-50 hover:text-gray-900" onClick={() => navClick(logout)}>
              <LogOut size={14} className="text-gray-400" /> Déconnexion
            </button>
          </>
        )}
        {!isAuthenticated && (
          <>
            <div className="h-px bg-gray-100 mx-4 my-2" />
            <Link to="/connexion" className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium text-[#1A6B4A] no-underline transition-colors hover:bg-gray-50" onClick={() => onNavClick?.()}>
              <UserIcon size={14} /> Se connecter
            </Link>
            <Link to="/inscription" className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium text-[#D4722A] no-underline transition-colors hover:bg-gray-50" onClick={() => onNavClick?.()}>
              <UserIcon size={14} /> Créer un compte
            </Link>
          </>
        )}
      </div>
    </>
  )
}

// ==================== LISTING CARD ====================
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

// ==================== PAGINATION COMPONENT ====================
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

const Compte = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { toast, showToast } = useToast()

  const initialTab = searchParams.get('tab') || 'profil'
  const [tab, setTab] = useState(initialTab)

  useEffect(() => {
    const currentTab = searchParams.get('tab') || 'profil'
    if (currentTab !== tab) {
      navigate(`/compte?tab=${tab}`, { replace: true })
    }
  }, [tab])
  const [favorites, setFavorites] = useState([])
  const [subscriptions, setSubscriptions] = useState([])
  const [selectedListing, setSelectedListing] = useState(null)
  const [pendingChatListing, setPendingChatListing] = useState(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const { user, isAuthenticated, logout, updateUser } = useAuth()
  const { totalUnread } = useNotifications()

  const [profileNom, setProfileNom] = useState(user?.nom || user?.name?.split(' ').slice(1).join(' ') || '')
  const [profilePrenom, setProfilePrenom] = useState(user?.prenom || user?.name?.split(' ')[0] || '')
  const [profilePassword, setProfilePassword] = useState('')
  const [profilePasswordConfirm, setProfilePasswordConfirm] = useState('')
  const [editing, setEditing] = useState(false)
  const [showPwd, setShowPwd] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState(false)
  const [profilePhoto, setProfilePhoto] = useState(() => user?.photo_url || user?.photo || '')
  const [profilePhone, setProfilePhone] = useState(user?.phone_number || '')

  const profileScore = getProfileScore(user)
  const displayName = [user?.prenom, user?.nom].filter(Boolean).join(' ')
    || user?.name || user?.identifier || user?.email || 'Utilisateur'

  const [myListings, setMyListings] = useState([])
  const [listingsLoading, setListingsLoading] = useState(false)
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 8 // 4x2 grid

  useEffect(() => {
    if (tab !== 'annonces') return
    setListingsLoading(true)
    getMyListings().then(data => { 
      setMyListings(data)
      setListingsLoading(false)
      setCurrentPage(1) // Reset to first page when data loads
    }).catch(() => setListingsLoading(false))
  }, [tab])

  // Reset page when listings change
  useEffect(() => {
    setCurrentPage(1)
  }, [myListings.length])

  useEffect(() => { getFavorites().then(setFavorites) }, [])
  useEffect(() => {
    try { setSubscriptions(JSON.parse(localStorage.getItem('subscriptions') || '[]')) }
    catch { setSubscriptions([]) }
  }, [])

  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') setMobileMenuOpen(false) }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Pagination logic
  const totalPages = Math.ceil(myListings.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentListings = myListings.slice(startIndex, endIndex)

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return
    setCurrentPage(page)
    // Scroll to top of listings section
    const listingsSection = document.getElementById('listings-section')
    if (listingsSection) {
      listingsSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    if (!profileNom || !profilePrenom || !profilePassword) return
    if (profilePassword.length < 6) { setProfileError('Le mot de passe doit contenir au moins 6 caractères.'); return }
    setProfileLoading(true); setProfileError(''); setProfileSuccess(false)
    const result = await updateProfile({
      nom: profileNom,
      prenom: profilePrenom,
      email: user?.email || '',
      phone_number: profilePhone,
      role: user?.user_type || user?.type || user?.role || 'demandeur',
      password: profilePassword,
      password_confirmation: profilePassword,
    })
    if (result.error) { setProfileError(result.error); setProfileLoading(false); showToast(result.error, 'error'); return }
    updateUser({ nom: profileNom, prenom: profilePrenom, phone_number: profilePhone })
    setProfilePhoto(user?.photo_url || user?.photo || '')
    setProfileSuccess(true); setProfilePassword(''); setProfileLoading(false)
    showToast('Profil mis à jour avec succès !', 'success')
    setTimeout(() => setProfileSuccess(false), 4000)
  }

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setProfileLoading(true)
    const result = await updateProfilePhoto(file, {
      nom: profileNom,
      prenom: profilePrenom,
      email: user?.email || '',
      phone_number: profilePhone,
      role: user?.user_type || user?.type || user?.role || 'demandeur',
    })
    setProfileLoading(false)
    if (result.error) {
      showToast(result.error, 'error')
      return
    }
    const url = result?.user?.photo_url || result?.photo_url || result?.photo || ''
    if (url) {
      window.dispatchEvent(new Event('profilePhotoChange'))
      setProfilePhoto(url)
      showToast('Photo mise à jour', 'success')
    }
  }

  const removeFav = async id => {
    await removeFavorite(id)
    setFavorites(await getFavorites())
    showToast('Retiré des favoris', 'error')
  }

  const removeSub = idx => {
    const updated = subscriptions.filter((_, i) => i !== idx)
    setSubscriptions(updated)
    localStorage.setItem('subscriptions', JSON.stringify(updated))
    showToast('Alerte supprimée', 'error')
  }

  const toModal = item => ({
    id: item.id,
    description: item.title || item.description,
    contract_type: item.contract === 'Vente' ? 'vente' : (item.contract_type || 'location'),
    price: item.price || item.prix,
    superficie: Number(item.surface_m2) || item.surface || item.superficie,
    nb_pieces: Number(item.nombre_de_chambres) || item.rooms || item.nb_pieces,
    property_type: typeof item.property_type === 'object'
      ? item.property_type : { nom: item.type || item.property_type || item.property_type_name },
    neighborhood: typeof item.neighborhood === 'object'
      ? item.neighborhood : { nom: item.quartier || (item.location || '').split(',')[0].trim() },
    ville: item.ville || (typeof item.neighborhood === 'object' ? item.neighborhood?.ville?.nom : ''),
    photo: item.photo || item.file_path,
    photos: item.photos || [item.photo || item.file_path].filter(Boolean),
    user: item.user || { id: item.user_id, name: item.user_name || 'Propriétaire', telephone: item.phone || item.telephone || '+22800000000' },
    user_id: item.user_id || item.user?.id,
    user_type: item.user_type || item.user?.type || '',
    commodities: item.commodities || item.amenities || [],
    created_at: item.created_at || new Date().toISOString(),
  })

  const counts = { favoris: favorites.length, alertes: subscriptions.length }

  const navProps = {
    tab, setTab, counts, user, displayName, profileScore,
    profilePhoto, isAuthenticated, logout,
    onNavClick: () => setMobileMenuOpen(false),
  }

  const btnBase = 'px-6 py-2.5 rounded-lg text-sm font-semibold border-none cursor-pointer transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed'

  return (
    <div className="min-h-screen bg-[#F4F6F5] font-['Inter',sans-serif] [&_*]:box-border">

      {/* hamburger mobile */}
      <button
        className={`fixed top-14 right-4 z-[60] w-10 h-10 flex items-center justify-center rounded-xl bg-white shadow-lg border border-gray-100 text-gray-700 cursor-pointer lg:hidden hover:shadow-xl hover:scale-105 transition-all duration-300 ${tab === 'chat' ? 'hidden' : ''}`}
        onClick={() => setMobileMenuOpen(true)}
        aria-label="Ouvrir le menu"
      >
        <Menu size={20} />
      </button>

      {/* drawer mobile */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[70] bg-black/40 lg:hidden animate-[fadeIn_0.2s_ease]">
          <aside className="fixed top-0 left-0 bottom-0 w-[280px] z-[71] bg-white shadow-2xl flex flex-col animate-[slideRight_0.3s_ease_both]" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <span className="text-sm font-bold text-gray-900">Menu</span>
              <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-transparent text-gray-500 border-none cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => setMobileMenuOpen(false)} aria-label="Fermer">
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SidebarNav {...navProps} />
            </div>
          </aside>
        </div>
      )}

      {/* layout */}
      <div className="flex min-h-screen relative z-[1]">

        {/* sidebar fixe desktop */}
        <aside className="fixed top-0 left-0 bottom-0 w-[240px] z-50 hidden lg:flex flex-col pt-4" aria-label="Navigation du compte">
          <div className="flex-1 flex flex-col bg-white border-r border-gray-100 shadow-[2px_0_16px_rgba(0,0,0,0.04)] overflow-hidden">
            <SidebarNav {...navProps} onNavClick={undefined} />
          </div>
        </aside>

        {/* contenu principal */}
        <main className={`flex-1 lg:ml-[240px] flex flex-col ${tab === 'chat' ? 'h-screen overflow-hidden p-0' : 'min-h-screen overflow-y-auto p-4 sm:p-6 lg:p-8 xl:p-10 pt-16 sm:pt-8 pb-20 lg:pb-8'}`}>
          
          {/* header - caché quand on est sur le chat */}
          {tab !== 'chat' && (
            <div className="mb-2 sm:mb-3 animate-[fadeUp_0.4s_ease] shrink-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4722A] mb-1">Espace personnel</p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-1">
                {isAuthenticated
                  ? <>Bonjour, <span className="bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] bg-clip-text text-transparent">{user?.prenom || user?.name || user?.email || ''}</span> 👋</>
                  : 'Mon compte'}
              </h1>
              <p className="text-sm text-gray-500">
                {isAuthenticated
                  ? displayName
                    ? `Connecté en tant que ${displayName}`
                    : user?.email
                      ? `Connecté en tant que ${user.email}`
                      : 'Gérez vos favoris et alertes email.'
                  : 'Connectez-vous pour gérer vos favoris et messages.'}
              </p>
            </div>
          )}

          {/* tab content - scrollable sauf pour le chat */}
          <div className={`${tab === 'chat' ? 'flex-1 min-h-0' : 'flex-1 min-h-0 sticky top-0 h-full w-full'}`}>
            
            {/* PROFIL */}
            {tab === 'profil' && (
              <div key="profil" className="animate-[fadeUp_0.35s_ease_both]">
                {editing ? (
                  <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-7 shadow-sm hover:shadow-md transition-shadow duration-300">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h2 className="text-lg font-bold text-gray-900">Modifier mon profil</h2>
                        <p className="text-sm text-gray-500">Mettez à jour vos informations personnelles.</p>
                      </div>
                      <button
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gray-100 text-sm font-medium text-gray-700 border-none cursor-pointer hover:bg-gray-200 transition-all duration-200 hover:scale-105"
                        onClick={() => setEditing(false)}
                      >
                        <ChevronLeft size={15} /> Retour
                      </button>
                    </div>

                    <form className="max-w-lg" onSubmit={handleProfileSubmit}>
                      <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#1A6B4A] to-[#2E9E6B] flex items-center justify-center overflow-hidden shrink-0 shadow-md">
                          {profilePhoto
                            ? <img src={profilePhoto} alt="" className="w-full h-full object-cover" />
                            : <UserIcon size={26} className="text-white" />}
                        </div>
                        <div>
                          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 text-sm font-medium text-gray-700 cursor-pointer transition-all duration-200 hover:bg-gray-200 hover:scale-105">
                            <Camera size={15} />
                            {profilePhoto ? 'Changer la photo' : 'Ajouter une photo'}
                            <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                          </label>
                          {profilePhoto && (
                            <button type="button" className="block mt-1.5 text-xs text-red-500 bg-transparent border-none cursor-pointer hover:underline transition-all duration-200"
                              onClick={async () => { setProfilePhoto(''); window.dispatchEvent(new Event('profilePhotoChange')); }}>
                              Supprimer la photo
                            </button>
                          )}
                          <span className="inline-block mt-2 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-green/10 text-brand-green">{roleLabel(user)}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Prénom</label>
                          <div className="relative">
                            <input
                              type="text"
                              className={`w-full text-sm px-3.5 py-2.5 rounded-lg border bg-white transition-all duration-200 outline-none ${profilePrenom.length > 0 ? 'border-[#1A6B4A] ring-2 ring-[#1A6B4A]/20' : 'border-gray-200 focus:border-[#1A6B4A] focus:ring-2 focus:ring-[#1A6B4A]/20'}`}
                              value={profilePrenom}
                              onChange={e => setProfilePrenom(e.target.value)}
                              placeholder="Votre prénom"
                              required
                            />
                            {profilePrenom.length > 0 && (
                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1A6B4A]"><CheckCircle size={15} /></span>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Nom</label>
                          <div className="relative">
                            <input
                              type="text"
                              className={`w-full text-sm px-3.5 py-2.5 rounded-lg border bg-white transition-all duration-200 outline-none ${profileNom.length > 0 ? 'border-[#1A6B4A] ring-2 ring-[#1A6B4A]/20' : 'border-gray-200 focus:border-[#1A6B4A] focus:ring-2 focus:ring-[#1A6B4A]/20'}`}
                              value={profileNom}
                              onChange={e => setProfileNom(e.target.value)}
                              placeholder="Votre nom"
                              required
                            />
                            {profileNom.length > 0 && (
                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1A6B4A]"><CheckCircle size={15} /></span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1 mb-4">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Téléphone</label>
                        <input
                          type="tel"
                          className="w-full text-sm px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white transition-all duration-200 outline-none focus:border-[#1A6B4A] focus:ring-2 focus:ring-[#1A6B4A]/20"
                          value={profilePhone}
                          onChange={e => setProfilePhone(e.target.value)}
                          placeholder="+228 XX XX XX XX"
                        />
                      </div>

                      <div className="flex flex-col gap-1 mb-4">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Mot de passe</label>
                        <div className="relative">
                          <input
                            type={showPwd ? 'text' : 'password'}
                            className={`w-full text-sm px-3.5 py-2.5 rounded-lg border bg-white transition-all duration-200 outline-none pr-11 ${profilePassword.length === 0 ? 'border-gray-200 focus:border-[#1A6B4A] focus:ring-2 focus:ring-[#1A6B4A]/20' : profilePassword.length < 6 ? 'border-red-400 ring-2 ring-red-200' : 'border-[#1A6B4A] ring-2 ring-[#1A6B4A]/20'}`}
                            value={profilePassword}
                            onChange={e => setProfilePassword(e.target.value)}
                            placeholder="Minimum 6 caractères"
                            required
                            minLength={6}
                          />
                          <button
                            type="button"
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-transparent border-none text-gray-400 cursor-pointer hover:text-gray-600 transition-colors duration-200"
                            onClick={() => setShowPwd(v => !v)}
                            tabIndex={-1}
                            aria-label={showPwd ? 'Masquer' : 'Afficher'}
                          >
                            {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1 mb-4">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Confirmer le mot de passe</label>
                        <div className="relative">
                          <input
                            type={showPw ? "text" : "password"}
                            className={`w-full text-sm px-3.5 py-2.5 rounded-lg border bg-white transition-all duration-200 outline-none ${!profilePasswordConfirm ? 'border-gray-200 focus:border-[#1A6B4A] focus:ring-2 focus:ring-[#1A6B4A]/20' : profilePasswordConfirm !== profilePassword ? 'border-red-400 ring-2 ring-red-200' : 'border-[#1A6B4A] ring-2 ring-[#1A6B4A]/20'}`}
                            value={profilePasswordConfirm}
                            onChange={e => setProfilePasswordConfirm(e.target.value)}
                            placeholder="Répétez le mot de passe"
                            required
                          />
                          <button
                            type="button"
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-transparent border-none text-gray-400 cursor-pointer hover:text-gray-600 transition-colors duration-200"
                            onClick={() => setShowPw(v => !v)}
                            tabIndex={-1}
                            aria-label={showPw ? 'Masquer' : 'Afficher'}
                          >
                            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      {profileError && (
                        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 rounded-lg p-3 mb-4 animate-[fadeUp_0.3s_ease]">
                          <AlertCircle size={15} className="shrink-0" /> {profileError}
                        </div>
                      )}
                      {profileSuccess && (
                        <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg p-3 mb-4 animate-[fadeUp_0.3s_ease]">
                          <CheckCircle size={15} className="shrink-0" /> Profil mis à jour avec succès !
                        </div>
                      )}

                      <button
                        type="submit"
                        className={`${btnBase} inline-flex bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] text-white hover:from-[#155d3f] hover:to-[#268a5c] hover:shadow-lg hover:scale-105 active:scale-95`}
                        disabled={profileLoading || !profileNom || !profilePrenom || !profilePassword || profilePassword !== profilePasswordConfirm}
                      >
                        {profileLoading ? 'Enregistrement…' : 'Enregistrer les modifications'}
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="bg-white  rounded-2xl border border-gray-100 p-5 sm:p-7 shadow-sm hover:shadow-md transition-shadow duration-300">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h2 className="text-lg font-bold text-gray-900">Mon profil</h2>
                        <p className="text-sm text-gray-500">Vos informations personnelles.</p>
                      </div>
                      <button
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] text-white text-sm font-semibold border-none cursor-pointer hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-200"
                        onClick={() => setEditing(true)}
                      >
                        <Settings size={15} /> Modifier
                      </button>
                    </div>

                    <div className="flex items-center gap-5 mb-6 pb-6 border-b border-gray-100">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#1A6B4A] to-[#2E9E6B] flex items-center justify-center overflow-hidden shrink-0 shadow-md">
                        {profilePhoto
                          ? <img src={profilePhoto} alt="" className="w-full h-full object-cover" />
                          : <UserIcon size={26} className="text-white" />}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{displayName}</p>
                        <p className="text-sm text-gray-500">{user?.email || ''}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-green/10 text-brand-green">{roleLabel(user)}</span>
                          <span className="text-xs text-gray-400">Profil <strong className="text-[#1A6B4A]">{profileScore}%</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 max-w-lg">
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Prénom</p>
                        <p className="text-sm font-bold text-[#1A6B4A]">{profilePrenom || '—'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Nom</p>
                        <p className="text-sm font-bold text-[#1A6B4A]">{profileNom || '—'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Email</p>
                        <p className="text-sm font-bold text-[#1A6B4A]">{user?.email || '—'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Téléphone</p>
                        <p className="text-sm font-bold text-[#1A6B4A]">{profilePhone || '—'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Rôle</p>
                        <p className="text-sm font-bold text-[#1A6B4A]">{roleLabel(user)}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* FAVORIS */}
            {tab === 'favoris' && (
              <div key="favoris" className="animate-[fadeUp_0.35s_ease_both]">
                <p className="text-sm text-gray-500 mb-5">
                  <strong className="text-gray-900">{favorites.length}</strong> annonce{favorites.length !== 1 ? 's' : ''} sauvegardée{favorites.length !== 1 ? 's' : ''}
                </p>

                {favorites.length === 0 ? (
                  <div className="text-center py-16 px-4">
                    <div className="w-16 h-16 rounded-2xl bg-[#E6F2ED] flex items-center justify-center mx-auto mb-4 animate-[scaleIn_0.5s_ease]">
                      <Heart size={30} className="text-[#1A6B4A]" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Aucun favori pour l'instant</h3>
                    <p className="text-sm text-gray-500 max-w-sm mx-auto mb-6">Ajoutez des annonces à vos favoris pour les retrouver ici facilement.</p>
                    <Link to="/" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] text-white text-sm font-semibold no-underline hover:shadow-lg hover:scale-105 transition-all duration-200">
                      <Home size={14} /> Parcourir les annonces
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                    {favorites.map((item, i) => (
                      <FavCard
                        key={item.id}
                        item={item}
                        delay={i * 55}
                        onOpen={it => setSelectedListing(toModal(it))}
                        onDelete={removeFav}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ALERTES */}
            {tab === 'alertes' && (
              <div key="alertes" className="animate-[fadeUp_0.35s_ease_both]">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Mes alertes</h2>
                    <p className="text-sm text-gray-500">
                      <strong className="text-gray-900">{subscriptions.length}</strong> alerte{subscriptions.length !== 1 ? 's' : ''} active{subscriptions.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>

                {subscriptions.length === 0 ? (
                  <div className="text-center py-16 px-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                    <div className="w-16 h-16 rounded-2xl bg-[#E6F2ED] flex items-center justify-center mx-auto mb-4 animate-[scaleIn_0.5s_ease]">
                      <Bell size={30} className="text-[#1A6B4A]" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Aucune alerte configurée</h3>
                    <p className="text-sm text-gray-500 max-w-sm mx-auto mb-6">Utilisez le formulaire dans le footer pour créer une alerte et ne rater aucune annonce.</p>
                    <Link to="/" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#1A6B4A] to-[#2E9E6B] text-white text-sm font-semibold no-underline hover:shadow-lg hover:scale-105 transition-all duration-200">
                      <Home size={14} /> Retour à l'accueil
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {subscriptions.map((sub, idx) => (
                      <AlertCard
                        key={idx}
                        sub={sub}
                        delay={idx * 80}
                        onDelete={() => removeSub(idx)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ==================== MES ANNONCES - AVEC PAGINATION ET SCROLL ==================== */}
{/* ==================== MES ANNONCES - AVEC PAGINATION ET SCROLL UNIQUEMENT DANS LES CARTES ==================== */}
{tab === 'annonces' && (
  <div key="annonces" className="animate-[fadeUp_0.35s_ease_both]">
    {/* En-tête avec stats - PARTIE STATIQUE */}
    <div className="bg-[#F4F6F5] pt-0 pb-2">
      {/* En-tête avec bouton publier */}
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

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { 
            label: 'Publiées', 
            value: myListings.filter(l => (l.moderation_status === 'published' || l.status === 'published')).length, 
            icon: CheckCircle, 
            color: 'text-emerald-600 bg-emerald-50',
            border: 'border-emerald-100'
          },
          { 
            label: 'En attente', 
            value: myListings.filter(l => (l.moderation_status || l.status) === 'pending').length, 
            icon: Clock, 
            color: 'text-amber-600 bg-amber-50',
            border: 'border-amber-100'
          },
          { 
            label: 'Brouillons', 
            value: myListings.filter(l => l.status === 'draft').length, 
            icon: Home, 
            color: 'text-gray-500 bg-gray-100',
            border: 'border-gray-200'
          },
          { 
            label: 'Total', 
            value: myListings.length, 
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
    </div>

    {/* Section des annonces avec hauteur fixe et scroll UNIQUEMENT ici */}
    <div 
      id="listings-section"
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
      style={{ height: 'calc(100vh - 350px)' }}
    >
      <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-5">
        <h3 className="font-semibold text-gray-900 text-sm">
          Toutes mes annonces 
          <span className="ml-2 text-xs font-normal text-gray-400">
            ({myListings.length} annonce{myListings.length > 1 ? 's' : ''})
          </span>
        </h3>
        {totalPages > 1 && (
          <span className="text-xs text-gray-400">
            Page {currentPage} / {totalPages}
          </span>
        )}
      </div>

      {/* Contenu avec scrollbar UNIQUEMENT ici */}
      <div 
        className="p-4 h-[calc(100%-60px)] overflow-y-auto custom-scrollbar"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#1A6B4A #E5E7EB'
        }}
      >
        {listingsLoading ? (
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
        ) : myListings.length === 0 ? (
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
            {/* Grille 4 colonnes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {currentListings.map((item, index) => (
                <ListingCard
                  key={item.id}
                  listing={item}
                  delay={index * 80}
                  onClick={listing => setSelectedListing(toModal(listing))}
                  onHide={async (id) => {
                    await hideListing(id)
                    setMyListings(prev => prev.filter(l => l.id !== id))
                    showToast('Annonce masquée', 'success')
                  }}
                />
              ))}
            </div>

            {/* Pagination */}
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
)}
            {/* ==================== FIN MES ANNONCES ==================== */}

            {/* CHAT - Plein écran */}
            {tab === 'chat' && (
              <div key="chat" className="h-full w-full">
                <Chat embedded pendingListing={pendingChatListing} />
              </div>
            )}

          </div>
        </main>
      </div>

      {/* toast */}
      <div
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-2.5 px-5 py-3 rounded-xl text-sm font-medium shadow-lg transition-all duration-300 pointer-events-none ${toast.show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'} ${toast.type === 'success' ? 'bg-green-900 text-white' : 'bg-red-900 text-white'}`}
        role="status"
        aria-live="polite"
      >
        {toast.type === 'success'
          ? <CheckCircle size={16} />
          : <AlertCircle size={16} />}
        {toast.msg}
      </div>

      {/* mobile bottom notification bar */}
      <div className={`fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-white border-t border-gray-200 px-4 py-2 flex items-center justify-center shadow-[0_-4px_20px_rgba(0,0,0,0.08)] ${tab === 'chat' ? 'hidden' : ''}`}>
        <button
          onClick={() => { setTab('alertes'); setMobileMenuOpen(false) }}
          className="relative flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-gray-500 hover:text-[#1A6B4A] hover:bg-gray-50 border-none bg-transparent cursor-pointer transition-all duration-200 text-sm font-medium"
          aria-label="Notifications"
        >
          <Bell className="h-4.5 w-4.5" />
          <span>Notification</span>
          {totalUnread > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-tight shadow-sm">
              {totalUnread > 99 ? '99+' : totalUnread}
            </span>
          )}
        </button>
      </div>

      {/* modal annonce */}
      {selectedListing && (
        <AnnonceDetail
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
          onContact={(listing) => {
            setPendingChatListing(listing)
            setTab('chat')
            setSelectedListing(null)
          }}
        />
      )}
    </div>
  )
}

export default Compte