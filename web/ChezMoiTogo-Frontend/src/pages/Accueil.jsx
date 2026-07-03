import { useState, useEffect, useRef } from 'react'
import { Search, MapPin, Home, Wallet, FileText, Sparkles } from 'lucide-react'
import { getPropertyTypes, getNeighborhoods, getListings } from '../api'
import { generateBudgetOptions } from '../utils/budgetOptions'
import villaCover from '../assets/villa-cover.jpg'
import villaCoverWebp from '../assets/villa-cover.webp'
import villaCoverSm from '../assets/villa-cover-sm.jpg'

const AnimatedCounter = ({ value, suffix }) => {
  const [count, setCount] = useState(0)
  const ref = useRef(null)

  useEffect(() => {
    if (!value) return
    setCount(0)
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        const duration = 2000
        const start = performance.now()
        const step = (now) => {
          const progress = Math.min((now - start) / duration, 1)
          setCount(Math.floor(progress * value))
          if (progress < 1) requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
      }
    }, { threshold: 0.5 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [value])

  return <span ref={ref}>{count}{suffix}</span>
}

const Accueil = ({ onSearch }) => {
  const [propertyTypes, setPropertyTypes] = useState([])
  const [neighborhoods, setNeighborhoods] = useState([])
  const [localFilters, setLocalFilters] = useState({
    property_type_id: '',
    neighborhood_id: '',
    contract_type: '',
    budget_max: '',
  })
  const [listingsCount, setListingsCount] = useState(0)
  const [verifiedPct, setVerifiedPct] = useState(0)
  const [neighborhoodsCount, setNeighborhoodsCount] = useState(0)
  const [budgetOpts, setBudgetOpts] = useState([])

  useEffect(() => {
    getPropertyTypes().then(setPropertyTypes).catch(() => {})
    getNeighborhoods().then(data => {
      setNeighborhoods(data)
      if (data && data.length > 0) setNeighborhoodsCount(data.length)
    }).catch(() => {})
    getListings().then(data => {
      if (data && data.length > 0) {
        setListingsCount(data.length)
        const verified = data.filter(item => item.moderation_status === 'published' || item.badge === 'Vérifié').length
        setVerifiedPct(Math.round((verified / data.length) * 100))
        setBudgetOpts(generateBudgetOptions(data))
      }
    }).catch(() => {})
  }, [])

  useEffect(() => {
    onSearch(localFilters)
  }, [localFilters, onSearch])

  const updateFilter = (key, value) => setLocalFilters(prev => ({ ...prev, [key]: value }))

  return (
    <section id="accueil" className="relative pt-24 pb-16 min-h-[100dvh] flex flex-col justify-center overflow-hidden bg-[#032824]">
      {/* Background Image with optimized overlay */}
      <div className="absolute inset-0 z-0">
        <picture>
          <source srcSet={villaCoverWebp} type="image/webp" media="(min-width: 641px)" />
          <source srcSet={villaCoverSm} type="image/jpeg" media="(max-width: 640px)" />
          <img 
            src={villaCover} 
            alt="Villa au Togo" 
            className="w-full h-full object-cover" 
            aria-hidden="true" 
          />
        </picture>
        <div className="absolute inset-0 bg-linear-to-b from-[#032824]/90 via-[#032824]/70 to-[#032824]/95 backdrop-blur-[2px]"></div>
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center">
        
        {/* Header Text */}
        <div className="text-center max-w-3xl mx-auto mb-10 mt-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-md mb-6">
            <Sparkles className="w-4 h-4 text-brand-orange" />
            <span className="text-white text-xs sm:text-sm font-medium tracking-wide">La plateforme immobilière N°1 au Togo</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.1] mb-6">
            Trouvez votre <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-orange to-orange-300">Chez-vous</span><br />
            facilement.
          </h1>
          
          <p className="text-base sm:text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Des centaines d'annonces vérifiées à Lomé. Maisons, appartements, villas et terrains — trouvez le bien idéal et contactez directement les propriétaires.
          </p>
        </div>

        {/* Search Bar (Pro Design) */}
        <div className="w-full max-w-5xl bg-white md:rounded-full rounded-3xl shadow-2xl p-2 md:p-3 mb-16">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 md:gap-0 divide-y md:divide-y-0 md:divide-x divide-gray-400">
            
            {/* Type de bien */}
            <div className="flex-1 px-4 py-2 md:py-0">
              <label className="flex flex-col justify-center items-center gap-1 cursor-pointer group">
                <span className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase tracking-wider group-hover:text-brand-orange transition-colors">
                  <Home className="w-3.5 h-3.5" /> Type de bien
                </span>
                <select 
                  className="w-full select border-0 text-center bg-transparent text-gray-800 font-medium text-sm sm:text-base outline-none cursor-pointer appearance-none"
                  value={localFilters.property_type_id} 
                  onChange={e => updateFilter('property_type_id', e.target.value)}
                >
                  <option value="">Tous les types</option>
                  {propertyTypes.map((type) => (
                    <option key={type.id} value={type.id}>{type.nom || type.name}</option>
                  ))}
                </select>
              </label>
            </div>

            {/* Quartier */}
            <div className="flex-1 px-4 py-2 md:py-0">
              <label className="flex flex-col justify-center items-center gap-1 cursor-pointer group">
                <span className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase tracking-wider group-hover:text-brand-orange transition-colors">
                  <MapPin className="w-3.5 h-3.5" /> Quartier
                </span>
                <select 
                  className="w-full select border-0 text-center bg-transparent text-gray-800 font-medium text-sm sm:text-base outline-none cursor-pointer appearance-none"
                  value={localFilters.neighborhood_id} 
                  onChange={e => updateFilter('neighborhood_id', e.target.value)}
                >
                  <option value="">Tous les quartiers</option>
                  {neighborhoods.map((quartier) => (
                    <option key={quartier.id} value={quartier.id}>{quartier.nom || quartier.name}</option>
                  ))}
                </select>
              </label>
            </div>

            {/* Budget max */}
            <div className="flex-1 px-4 py-2 md:py-0">
              <label className="flex flex-col justify-center items-center gap-1 cursor-pointer group">
                <span className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase tracking-wider group-hover:text-brand-orange transition-colors">
                  <Wallet className="w-3.5 h-3.5" /> Budget max
                </span>
                <select 
                  className="w-full select border-0 text-center bg-transparent text-gray-800 font-medium text-sm sm:text-base outline-none cursor-pointer appearance-none"
                  value={localFilters.budget_max} 
                  onChange={e => updateFilter('budget_max', e.target.value)}
                >
                  <option value="">Peu importe</option>
                  {budgetOpts.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </label>
            </div>

            {/* Contrat */}
            <div className="flex-1 px-4 py-2 md:py-0">
              <label className="flex flex-col justify-center items-center gap-1 cursor-pointer group">
                <span className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase tracking-wider group-hover:text-brand-orange transition-colors">
                  <FileText className="w-3.5 h-3.5" /> Contrat
                </span>
                <select 
                  className="w-full select border-0 text-center bg-transparent text-gray-800 font-medium text-sm sm:text-base outline-none cursor-pointer appearance-none"
                  value={localFilters.contract_type} 
                  onChange={e => updateFilter('contract_type', e.target.value)}
                >
                  <option value="">Tous</option> 
                  <option value="location">Location</option>
                  <option value="vente">Vente</option>
                </select>
              </label>
            </div>

            {/* Search CTA (Visual purpose & Mobile usability) */}
            {/* <div className="px-2 pb-2 md:pb-0 md:px-0 md:pr-1 flex items-center justify-center">
              <button 
                onClick={() => onSearch(localFilters)}
                className="w-full md:w-auto bg-brand-orange hover:bg-[#e05a00] text-white rounded-2xl md:rounded-full p-4 md:px-8 md:py-4 flex items-center justify-center gap-2 transition-all duration-300 shadow-lg hover:shadow-brand-orange/30 transform hover:-translate-y-0.5"
              >
                <Search className="w-5 h-5" />
                <span className="md:hidden font-bold text-base">Rechercher</span>
              </button>
            </div> */}
            
          </div>
        </div>

        {/* Stats Section */}
        <div className="w-full max-w-5xl border-t border-white/10 pt-8 mt-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 text-center">
            <div className="flex flex-col items-center justify-center">
              <div className="text-3xl md:text-4xl font-black text-brand-orange mb-1">
                <AnimatedCounter value={listingsCount || 1200} suffix="+" />
              </div>
              <div className="text-gray-400 text-sm font-medium">Annonces actives</div>
            </div>
            <div className="flex flex-col items-center justify-center">
              <div className="text-3xl md:text-4xl font-black text-brand-orange mb-1">
                <AnimatedCounter value={verifiedPct || 95} suffix="%" />
              </div>
              <div className="text-gray-400 text-sm font-medium">Annonces vérifiées</div>
            </div>
            <div className="flex flex-col items-center justify-center">
              <div className="text-3xl md:text-4xl font-black text-brand-orange mb-1">
                <AnimatedCounter value={neighborhoodsCount || 14} suffix="" />
              </div>
              <div className="text-gray-400 text-sm font-medium">Quartiers couverts</div>
            </div>
            <div className="flex flex-col items-center justify-center">
              <div className="text-3xl md:text-4xl font-black text-brand-orange mb-1">
                Gratuit
              </div>
              <div className="text-gray-400 text-sm font-medium">Pour les demandeurs</div>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}

export default Accueil