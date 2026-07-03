import { useState, useEffect } from 'react'
import { 
  MapPin, Bell, X, Mail, Check, Phone, MessageCircle, 
  Globe, 
  Home, Building, Search, User, Heart, Shield, 
  ChevronRight, Send, Clock, Award, ThumbsUp, Info,
  ArrowRight, Sparkles
} from 'lucide-react'
import { getPropertyTypes, getNeighborhoods, subscribeToAlerts } from '../api'
import logoSrc from '../assets/ChezMoiTogo.jpeg'

// Composant Social Icon amélioré
const SocialIcon = ({ children, href, label }) => (
  <a 
    href={href} 
    aria-label={label}
    className="group relative w-10 h-10 rounded-full bg-white/5 hover:bg-brand-green flex items-center justify-center transition-all duration-300 hover:scale-110 hover:-translate-y-1"
  >
    <span className="text-brand-orange  group-hover:text-white transition-colors duration-300">
      {children}
    </span>
    <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-300 text-bold text-[12px] text-brand-green whitespace-nowrap bg-white/80 px-2 py-0.5 rounded-md">
      {label}
    </span>
  </a>
)

// Composant FooterLink amélioré
const FooterLink = ({ href, children, icon: Icon }) => (
  <li>
    <a 
      href={href} 
      className="group flex items-center gap-2 text-gray-400 hover:text-white transition-all duration-200 text-sm py-1.5"
    >
      {Icon && <Icon className="h-3.5 w-3.5 text-brand-green/50 group-hover:text-brand-green transition-colors duration-200" />}
      <span className="relative">
        {children}
        <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-gradient-to-r to-brand-orange transition-all duration-300 group-hover:w-full rounded-full" />
      </span>
    </a>
  </li>
)

// Section Header avec icône
const SectionHeader = ({ icon: Icon, title, subtitle }) => (
  <div className="flex items-center gap-3 mb-4">
    <div className="w-8 h-8 rounded-lg bg-brand-green/20 flex items-center justify-center shrink-0">
      <Icon className="h-4 w-4 text-brand-green" />
    </div>
    <div>
      <h3 className="text-sm font-bold tracking-wider text-brand-orange/90 uppercase">
        {title}
      </h3>
      {subtitle && (
        <p className="text-xs text-gray-500 hidden sm:block">{subtitle}</p>
      )}
    </div>
  </div>
)

// Badge de statut
const StatusBadge = ({ children }) => (
  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-green/20 text-brand-green text-[10px] font-medium">
    <Sparkles className="h-3 w-3" />
    {children}
  </span>
)

const Footer = () => {
  const [showModal, setShowModal] = useState(false)
  const [propertyTypes, setPropertyTypes] = useState([])
  const [neighborhoods, setNeighborhoods] = useState([])
  const [form, setForm] = useState({ 
    email: '', 
    contract_type: '', 
    budget_max: '', 
    budget_min: '',
    property_type_id: '', 
    neighborhood_id: '' 
  })
  const [status, setStatus] = useState('idle')
  const [currentYear] = useState(new Date().getFullYear())

  useEffect(() => {
    getPropertyTypes().then(setPropertyTypes).catch(() => {})
    getNeighborhoods().then(setNeighborhoods).catch(() => {})
  }, [])

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email) return
    setStatus('loading')
    await subscribeToAlerts(form)
    setStatus('success')
    setTimeout(() => { 
      setShowModal(false)
      setStatus('idle')
      setForm({ email: '', contract_type: '', budget_max: '', property_type_id: '', neighborhood_id: '' })
    }, 2500)
  }

  return (
    <footer className="relative bg-gradient-to-b from-[#053f38] to-[#032b26] text-gray-900 pt-16 pb-8 px-4 sm:px-6 md:px-8 border-t border-white/5 overflow-hidden">
      {/* Decorative background elements */}
      {/* <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-green/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-brand-orange/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-3xl" />
      </div> */}

      <div className="relative max-w-7xl mx-auto">
        {/* Top section avec logo et description */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 mb-12">
          <div className="lg:col-span-1 flex flex-col space-y-4">
            <div className="flex items-center gap-3">
              <img src={logoSrc} alt="ChezMoiTogo" className="h-12 w-auto rounded-xl shadow-lg" />
              <span className="text-2xl font-black">
                <span className="text-[#068374]">Chez</span>
                <span className="text-brand-orange">Moi</span>
                <span className="text-[#068374]">Togo</span>
              </span>
            </div>
            <StatusBadge>✓ Plateforme officielle</StatusBadge>
            
            <p className="text-sm text-gray-400 leading-relaxed max-w-sm">
              La plateforme de confiance pour l'immobilier à Lomé, Togo. 
              Trouvez ou publiez vos biens en toute simplicité et sans intermédiaire caché.
            </p>
            
            <div className="flex items-center gap-2 pt-2 flex-wrap">
              <SocialIcon href="#facebook" label="Facebook">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
              </SocialIcon>
              <SocialIcon href="#instagram" label="Instagram">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
              </SocialIcon>
              <SocialIcon href="#twitter" label="Twitter">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
              </SocialIcon>
              <SocialIcon href="#youtube" label="YouTube">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M22.5 6.4a2.8 2.8 0 0 0-2-2C18.9 4 12 4 12 4s-6.9 0-8.5.4a2.8 2.8 0 0 0-2 2C1 8.2 1 12 1 12s0 3.8.5 5.6a2.8 2.8 0 0 0 2 2C5.1 20 12 20 12 20s6.9 0 8.5-.4a2.8 2.8 0 0 0 2-2c.5-1.8.5-5.6.5-5.6s0-3.8-.5-5.6z"/><path d="M10 15.5V8.5l6 3.5-6 3.5z"/></svg>
              </SocialIcon>
              <SocialIcon href="#whatsapp" label="WhatsApp">
                <MessageCircle className="h-4 w-4" />
              </SocialIcon>
            </div>
          </div>

          <div className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {/* Pour les demandeurs */}
            <div>
              <SectionHeader icon={User} title="Demandeurs" subtitle="Trouvez votre bien" />
              <ul className="space-y-1.5">
                <FooterLink href="/annonces" icon={Search}>Rechercher un bien</FooterLink>
                <FooterLink href="/annonces" icon={Home}>Annonces</FooterLink>
                <FooterLink href="/compte" icon={Heart}>Mes favoris</FooterLink>
                <FooterLink href="/compte" icon={User}>Mon compte</FooterLink>
                <FooterLink href="#comment-ca-marche" icon={Clock}>Comment ça marche</FooterLink>
              </ul>
            </div>

            {/* Pour les propriétaires */}
            <div>
              <SectionHeader icon={Building} title="Propriétaires" subtitle="Publiez votre bien" />
              <ul className="space-y-1.5">
                <FooterLink href="/depot-annonce" icon={Send}>Déposer une annonce</FooterLink>
                <FooterLink href="/compte" icon={Shield}>Gérer mes annonces</FooterLink>
                <FooterLink href="/compte" icon={Award}>Statistiques</FooterLink>
                <FooterLink href="/compte" icon={ThumbsUp}>Témoignages</FooterLink>
              </ul>
            </div>

            {/* À propos */}
            <div>
              <SectionHeader icon={Globe} title="ChezMoiTogo" subtitle="À propos" />
              <ul className="space-y-1.5">
                <FooterLink href="/a-propos" icon={Info}>À propos</FooterLink>
                <FooterLink href="/contact" icon={Phone}>Contact</FooterLink>
                <FooterLink href="/mentions-legales" icon={Shield}>Mentions légales</FooterLink>
                <FooterLink href="/confidentialite" icon={Shield}>Confidentialité</FooterLink>
                <FooterLink href="/faq" icon={MessageCircle}>FAQ</FooterLink>
              </ul>
            </div>
          </div>
        </div>

        {/* Newsletter / Alerte section */}
        <div className="relative mb-12 p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-brand-green/20 via-brand-green/10 to-transparent border border-brand-green/20 backdrop-blur-sm overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-brand-green/5 to-transparent pointer-events-none animate-pulse" />
          
          <div className="relative flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-green to-brand-green/70 flex items-center justify-center shrink-0 shadow-lg shadow-brand-green/20 group-hover:scale-110 transition-transform duration-300">
              <Bell className="h-7 w-7 text-white" />
            </div>
            
            <div className="flex-1 text-center sm:text-left">
              <p className="text-white font-semibold text-base sm:text-lg flex items-center justify-center sm:justify-start gap-2">
                Vous cherchez un logement ?
                <span className="hidden sm:inline-flex text-brand-orange">✨</span>
              </p>
              <p className="text-gray-400 text-xs sm:text-sm mt-0.5 max-w-lg">
                Abonnez-vous aux alertes email et recevez les nouvelles annonces correspondant à vos critères en temps réel.
              </p>
            </div>
            
            <button 
              onClick={() => setShowModal(true)} 
              className="group/btn shrink-0 bg-gradient-to-r from-brand-green to-brand-green/80 text-white text-sm font-semibold px-6 py-3 rounded-xl hover:shadow-lg hover:shadow-brand-green/30 transition-all duration-300 border-none cursor-pointer flex items-center gap-2 hover:scale-105 active:scale-95"
            >
              <Bell className="h-4 w-4 group-hover/btn:rotate-12 transition-transform duration-300" />
              Créer une alerte
              <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform duration-300" />
            </button>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <span className="text-brand-orange">©</span> {currentYear} ChezMoiTogo
            </span>
            <span className="hidden sm:inline text-gray-700">|</span>
            <span className="flex items-center gap-1">
              <Shield className="h-3 w-3 text-brand-green/50" />
              Tous droits réservés
            </span>
          </div>
          
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1.5 hover:text-white transition-colors duration-200 cursor-pointer group">
              <MapPin className="h-3.5 w-3.5 text-brand-green group-hover:scale-110 transition-transform duration-200" />
              <span>Lomé, Togo</span>
            </div>
            
            <span className="text-gray-700">|</span>
            
            <div className="flex items-center gap-1.5 hover:text-white transition-colors duration-200 cursor-pointer group">
              <Clock className="h-3.5 w-3.5 text-brand-orange/70 group-hover:scale-110 transition-transform duration-200" />
              <span>24/7 Support</span>
            </div>
            
            <span className="text-gray-700">|</span>
            
            <div className="flex items-center gap-1.5">
              <span className="inline-flex h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-gray-500">En ligne</span>
            </div>
          </div>
        </div>

        {/* Version mobile indicator */}
        <div className="mt-4 text-center sm:hidden">
          <p className="text-[10px] text-gray-600">
            Version mobile • {currentYear}
          </p>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-[fadeIn_0.2s_ease]" 
          onClick={() => { if (status !== 'loading') setShowModal(false) }}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 sm:p-8 relative animate-[scaleIn_0.25s_ease]" 
            onClick={e => e.stopPropagation()}
          >
            <button 
              onClick={() => { if (status !== 'loading') { setShowModal(false); setStatus('idle') } }} 
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 bg-transparent border-none cursor-pointer transition-all duration-200 flex items-center justify-center hover:rotate-90"
            >
              <X className="h-4 w-4" />
            </button>

            {status === 'success' ? (
              <div className="text-center py-8 animate-[fadeUp_0.4s_ease]">
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-green-500 to-green-400 flex items-center justify-center shadow-lg shadow-green-500/30">
                  <Check className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Inscription réussie ! 🎉</h3>
                <p className="text-sm text-gray-500 mt-3 max-w-sm mx-auto">
                  Vous recevrez un email dès qu'une annonce correspondant à vos critères sera publiée.
                </p>
                <button 
                  onClick={() => { setShowModal(false); setStatus('idle') }}
                  className="mt-6 bg-brand-green text-white px-6 py-2.5 rounded-xl font-medium hover:bg-brand-green/90 transition-colors border-none cursor-pointer"
                >
                  OK, compris !
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-green to-brand-green/70 flex items-center justify-center shadow-lg shadow-brand-green/20">
                    <Bell className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Alertes personnalisées</h3>
                    <p className="text-sm text-gray-500">Recevez un email quand une annonce correspond à vos critères.</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-gray-600 mb-1 block flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-brand-green" />
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input 
                        type="email" 
                        required 
                        value={form.email} 
                        onChange={e => update('email', e.target.value)} 
                        placeholder="exemple@email.com" 
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green transition-all duration-200"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">Type de bien</label>
                      <select 
                        value={form.property_type_id} 
                        onChange={e => update('property_type_id', e.target.value)} 
                        className="w-full px-3 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green transition-all duration-200 appearance-none"
                      >
                        <option value="">Tous les types</option>
                        {propertyTypes.map(t => (
                          <option key={t.id} value={t.id}>{t.nom}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">Quartier</label>
                      <select 
                        value={form.neighborhood_id} 
                        onChange={e => update('neighborhood_id', e.target.value)} 
                        className="w-full px-3 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green transition-all duration-200 appearance-none"
                      >
                        <option value="">Tous les quartiers</option>
                        {neighborhoods.map(n => (
                          <option key={n.id} value={n.id}>{n.nom}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">Contrat</label>
                      <select 
                        value={form.contract_type} 
                        onChange={e => update('contract_type', e.target.value)} 
                        className="w-full px-3 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green transition-all duration-200 appearance-none"
                      >
                        <option value="">Tous les contrats</option>
                        <option value="location">📍 Location</option>
                        <option value="vente">💰 Vente</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">Budget max</label>
                      <select 
                        value={form.budget_max} 
                        onChange={e => update('budget_max', e.target.value)} 
                        className="w-full px-3 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green transition-all duration-200 appearance-none"
                      >
                        <option value="">Aucune limite</option>
                        <option value="50000">50 000 F</option>
                        <option value="100000">100 000 F</option>
                        <option value="200000">200 000 F</option>
                        <option value="500000">500 000 F</option>
                        <option value="1000000">1 000 000 F</option>
                        <option value="5000000">5 000 000 F</option>
                      </select>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={status === 'loading'} 
                    className="w-full bg-gradient-to-r from-brand-green to-brand-green/90 text-white py-3.5 rounded-xl font-semibold hover:shadow-lg hover:shadow-brand-green/30 transition-all duration-200 disabled:opacity-60 border-none cursor-pointer flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {status === 'loading' ? (
                      <>
                        <span className="loading loading-spinner loading-sm" />
                        <span>Inscription en cours...</span>
                      </>
                    ) : (
                      <>
                        <Bell className="h-4 w-4" />
                        S'abonner aux alertes
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </footer>
  )
}

export default Footer