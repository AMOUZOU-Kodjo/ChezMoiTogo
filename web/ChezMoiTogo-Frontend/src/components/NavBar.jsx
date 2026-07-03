import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  Menu, X, User, MessageSquare, LogOut, Bell, ChevronLeft,
  Home, Building2, BookOpen, Coins, Heart, LogIn, UserPlus,
  Sparkles, ChevronRight, Circle, CheckCircle, Clock, AlertCircle
} from 'lucide-react'
import logoSrc from '../assets/ChezMoiTogo.jpeg'
import useAuth from '../hooks/useAuth'
import { useNotifications } from '../contexts/NotificationContext'

const navLinks = [
  { href: '/#accueil', label: 'Accueil', icon: Home },
  { href: '/#annonces', label: 'Annonces', icon: Building2 },
  { href: '/#comment-ca-marche', label: 'Comment ça marche', icon: BookOpen },
  { href: '/#tarifs', label: 'Tarifs', icon: Coins },
]

const NavBar = () => {
  const [open, setOpen] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()
  const [profilePhoto, setProfilePhoto] = useState(() => user?.photo_url || user?.photo || user?.file_path || '')
  const location = useLocation()
  const { notifications, totalUnread, unreadConversations, markAllRead } = useNotifications()

  // Scroll detection pour l'effet de glassmorphism
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const check = () => setProfilePhoto(user?.photo_url || user?.photo || user?.file_path || '')
    window.addEventListener('profilePhotoChange', check)
    window.addEventListener('focus', check)
    return () => { window.removeEventListener('profilePhotoChange', check); window.removeEventListener('focus', check) }
  }, [user])
  
  const bellRef = useRef(null)
  const dropdownRef = useRef(null)

  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection('')
      return
    }
    const ids = ['accueil', 'annonces', 'comment-ca-marche', 'tarifs']
    const obs = new IntersectionObserver((entries) => {
      const visible = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)
      if (visible.length > 0) setActiveSection('#' + visible[0].target.id)
    }, { rootMargin: '-80px 0px -50% 0px', threshold: [0, 0.25, 0.5] })
    ids.forEach(id => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [location.pathname])

  useEffect(() => {
    const handleClick = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target) &&
          dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setBellOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const navLabel = (href) => {
    if (href.startsWith('/#')) return activeSection === '#' + href.split('#')[1]
    if (href.startsWith('/')) return location.pathname === href
    return activeSection === href
  }

  const linkClass = (href) => {
    const base = 'relative whitespace-nowrap text-sm xl:text-base transition-all duration-300 ease-out flex items-center gap-1.5'
    const active = navLabel(href)
    return `${base} ${active ? 'text-[#068374] font-semibold' : 'text-gray-600 hover:text-[#068374]'}`
  }

  const linkDecor = (href) =>
    navLabel(href) ? (
      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-[#068374] animate-[linkActive_0.3s_ease]" />
    ) : null

  const formatTime = (iso) => {
    const d = new Date(iso)
    const now = new Date()
    const diff = now - d
    if (diff < 60000) return 'à l\'instant'
    if (diff < 3600000) return `${Math.floor(diff / 60000)} min`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
  }

  const recentNotifications = notifications.slice(0, 10)

  const IconComponent = ({ icon: Icon, className = "h-4 w-4" }) => {
    return <Icon className={className} />
  }

  return (
    <nav 
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ease-out ${
        scrolled 
          ? 'bg-white/85 backdrop-blur-xl shadow-lg border-b border-gray-100/50' 
          : 'bg-white/95 backdrop-blur-sm shadow-sm border-b border-gray-100'
      }`}
    >
      <style>{`
        @keyframes linkActive {
          from { width: 0; opacity: 0; }
          to { width: 24px; opacity: 1; }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-12px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes bellIn {
          from { opacity: 0; transform: translateY(-8px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        .nav-underline {
          position: relative;
        }
        .nav-underline::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 50%;
          width: 0;
          height: 2.5px;
          background: linear-gradient(90deg, #068374, #0a9e8a);
          transition: all 0.3s cubic-bezier(0.22, 0.61, 0.36, 1);
          transform: translateX(-50%);
          border-radius: 2px;
          opacity: 0;
        }
        .nav-underline:hover::after {
          width: 80%;
          opacity: 1;
        }
        .nav-underline.active::after {
          width: 60%;
          opacity: 1;
        }
        .mobile-menu-enter {
          animation: slideDown 0.25s cubic-bezier(0.22, 0.61, 0.36, 1);
        }
        .bell-dropdown-enter {
          animation: bellIn 0.2s cubic-bezier(0.22, 0.61, 0.36, 1);
        }
        .glass-effect {
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }
        .ring-pulse {
          animation: pulse 2s ease-in-out infinite;
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="relative">
            <img src={logoSrc} alt="ChezMoiTogo" className="h-10 sm:h-11 w-auto transition-transform duration-300 group-hover:scale-105" />
            <div className="absolute -inset-2 rounded-full bg-[#068374]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
          </div>
          <span className="text-lg text-[#068374] sm:text-xl font-bold whitespace-nowrap tracking-tight">
            Chez<span className="text-[#D4722A]">Moi</span>Togo
          </span>
        </a>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-0.5 xl:gap-1.5">
          {navLinks.map(({ href, label, icon: Icon }) => (
            href.startsWith('/') ? (
              <Link 
                key={href} 
                to={href} 
                className={`px-3 xl:px-4 py-2 rounded-xl nav-underline ${linkClass(href)} ${navLabel(href) ? 'active' : ''} hover:bg-gray-50/80 transition-all duration-300`}
              >
                <Icon className="h-4 w-4 opacity-60" strokeWidth={1.5} />
                {label}
                {linkDecor(href)}
              </Link>
            ) : (
              <a 
                key={href} 
                href={href} 
                className={`px-3 xl:px-4 py-2 rounded-xl nav-underline ${linkClass(href)} ${navLabel(href) ? 'active' : ''} hover:bg-gray-50/80 transition-all duration-300`}
              >
                <Icon className="h-4 w-4 opacity-60" strokeWidth={1.5} />
                {label}
                {linkDecor(href)}
              </a>
            )
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-2 xl:gap-3">
          {isAuthenticated ? (
            <>
              {/* Notification Bell */}
              <div className="relative" ref={bellRef}>
                <button
                  className={`relative flex items-center justify-center w-10 h-10 rounded-xl text-gray-500 hover:text-[#068374] hover:bg-[#068374]/5 border-none bg-transparent cursor-pointer transition-all duration-300 ${
                    bellOpen ? 'bg-[#068374]/10 text-[#068374]' : ''
                  }`}
                  onClick={() => setBellOpen(v => !v)}
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5 transition-transform duration-300 hover:scale-110" strokeWidth={1.5} />
                  {totalUnread > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-gradient-to-br from-red-500 to-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center leading-tight shadow-lg ring-2 ring-white ring-pulse">
                      {totalUnread > 99 ? '99+' : totalUnread}
                    </span>
                  )}
                </button>

                {bellOpen && (
                  <div
                    ref={dropdownRef}
                    className="absolute right-0 top-full mt-3 w-[380px] bg-white rounded-2xl shadow-2xl border border-gray-100/80 overflow-hidden bell-dropdown-enter z-50 glass-effect"
                  >
                    <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100/80 bg-gradient-to-r from-[#068374]/5 to-transparent">
                      <span className="text-sm font-bold text-gray-900 flex items-center gap-2">
                        <Bell className="h-4 w-4 text-[#068374]" strokeWidth={1.5} />
                        Notifications
                        {recentNotifications.length > 0 && (
                          <span className="text-[10px] font-normal text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                            {recentNotifications.length}
                          </span>
                        )}
                      </span>
                      <div className="flex gap-2">
                        {recentNotifications.length > 0 && (
                          <button
                            className="text-[11px] font-medium text-[#068374] bg-transparent border-none cursor-pointer hover:text-[#056654] transition-colors px-2 py-1 rounded-lg hover:bg-[#068374]/5"
                            onClick={() => { markAllRead(); setBellOpen(false) }}
                          >
                            Tout marquer lu
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                      {recentNotifications.length === 0 && unreadConversations === 0 ? (
                        <div className="py-12 text-center text-gray-400">
                          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-3">
                            <Bell className="h-8 w-8 text-gray-300" strokeWidth={1.5} />
                          </div>
                          <p className="text-sm font-medium text-gray-500">Aucune notification</p>
                          <p className="text-xs text-gray-400 mt-1">Vous serez notifié des nouvelles activités</p>
                        </div>
                      ) : (
                        <>
                          {unreadConversations > 0 && (
                            <Link
                              to="/compte?tab=chat"
                              className="flex items-center gap-3 px-5 py-3.5 hover:bg-[#068374]/5 transition-all duration-200 no-underline border-b border-gray-50 group"
                              onClick={() => setBellOpen(false)}
                            >
                              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                                <MessageSquare className="h-5 w-5 text-blue-500" strokeWidth={1.5} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-gray-900">{unreadConversations} conversation{unreadConversations > 1 ? 's' : ''} non lue{unreadConversations > 1 ? 's' : ''}</p>
                                <p className="text-xs text-gray-500">Vous avez des messages en attente</p>
                              </div>
                              <ChevronLeft className="h-4 w-4 text-gray-300 rotate-180 shrink-0 group-hover:text-[#068374] transition-colors duration-200" strokeWidth={1.5} />
                            </Link>
                          )}
                          {recentNotifications.map((n, i) => (
                            <div
                              key={n.id || i}
                              className={`flex items-start gap-3 px-5 py-3.5 transition-all duration-200 cursor-pointer ${
                                !n.read ? 'bg-[#068374]/5 border-l-4 border-[#068374]' : 'hover:bg-gray-50/80'
                              }`}
                              onClick={() => {
                                if (n.conversation_id) {
                                  window.location.href = '/compte?tab=chat'
                                }
                                setBellOpen(false)
                              }}
                            >
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 ${
                                n.type === 'message' ? 'bg-blue-50' : 'bg-amber-50'
                              }`}>
                                {n.type === 'message' ? (
                                  <MessageSquare className="h-5 w-5 text-blue-500" strokeWidth={1.5} />
                                ) : (
                                  <Bell className="h-5 w-5 text-amber-500" strokeWidth={1.5} />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">{n.title}</p>
                                <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">{n.body}</p>
                                <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                                  <span className="w-1 h-1 rounded-full bg-gray-300" />
                                  {formatTime(n.created_at)}
                                </p>
                              </div>
                              {!n.read && (
                                <span className="w-2.5 h-2.5 rounded-full bg-[#068374] shrink-0 mt-1.5 ring-2 ring-[#068374]/20 ring-pulse" />
                              )}
                            </div>
                          ))}
                        </>
                      )}
                    </div>

                    <Link
                      to="/notifications"
                      className="block text-center text-xs font-semibold text-[#068374] py-3.5 border-t border-gray-100/80 no-underline hover:bg-[#068374]/5 transition-all duration-200 group"
                      onClick={() => setBellOpen(false)}
                    >
                      Voir toutes les notifications
                      <ChevronRight className="inline-block h-3 w-3 ml-1 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
                    </Link>
                  </div>
                )}
              </div>

              {/* Avatar / Compte */}
              <Link 
                to="/compte" 
                className="flex items-center gap-2 text-gray-600 hover:text-[#068374] whitespace-nowrap text-sm xl:text-base transition-all duration-300 px-2 py-2 rounded-xl hover:bg-[#068374]/5 group"
              >
                {profilePhoto ? (
                  <div className="relative">
                    <img 
                      src={profilePhoto} 
                      alt="" 
                      className="w-8 h-8 rounded-full object-cover border-2 border-[#068374]/30 group-hover:border-[#068374] transition-all duration-300 group-hover:scale-105" 
                    />
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#068374] to-[#0a9e8a] flex items-center justify-center text-white font-semibold text-sm group-hover:scale-105 transition-transform duration-300">
                    {user?.prenom?.[0] || user?.name?.[0] || 'U'}
                  </div>
                )}
              </Link>

              {/* Déconnexion */}
              <button 
                onClick={() => { logout() }} 
                className="flex items-center gap-1.5 text-gray-500 hover:text-red-600 whitespace-nowrap text-sm xl:text-base transition-all duration-300 px-3 py-2 rounded-xl hover:bg-red-50/50 border-none bg-transparent cursor-pointer group"
              >
                <LogOut className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" strokeWidth={1.5} />
                <span className="hidden xl:inline">Déconnexion</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/compte" className="flex items-center gap-1.5 text-gray-600 hover:text-[#068374] whitespace-nowrap text-sm xl:text-base transition-all duration-300 px-3 py-2 rounded-xl hover:bg-[#068374]/5">
                <User className="h-4 w-4" strokeWidth={1.5} /> Mon compte
              </Link>
              <Link to="/connexion" className="flex items-center gap-1.5 text-gray-600 hover:text-[#068374] whitespace-nowrap text-sm xl:text-base transition-all duration-300 px-3 py-2 rounded-xl hover:bg-[#068374]/5">
                <LogIn className="h-4 w-4" strokeWidth={1.5} /> Connexion
              </Link>
              <Link 
                to="/inscription" 
                className="flex items-center gap-1.5 text-white bg-gradient-to-r from-[#D4722A] to-[#c05a1a] px-4 xl:px-5 py-2.5 rounded-xl font-semibold hover:shadow-lg hover:scale-105 active:scale-95 whitespace-nowrap text-sm xl:text-base transition-all duration-300 shadow-md hover:shadow-[#D4722A]/30"
              >
                <UserPlus className="h-4 w-4" strokeWidth={1.5} /> S'inscrire
              </Link>
            </>
          )}
          
          {/* Bouton Publier */}
          <a 
            href="#publier" 
            className="flex items-center gap-1.5 bg-gradient-to-r from-[#d55924] to-[#c04e1f] text-white px-4 xl:px-5 py-2.5 rounded-xl font-semibold hover:shadow-lg hover:scale-105 active:scale-95 whitespace-nowrap text-sm xl:text-base transition-all duration-300 shadow-md hover:shadow-[#d55924]/30 ml-1"
          >
            <Sparkles className="h-4 w-4" strokeWidth={1.5} />
            Publier un bien
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button 
          onClick={() => setOpen(!open)} 
          className="lg:hidden relative w-10 h-10 flex items-center justify-center rounded-xl text-gray-700 hover:bg-gray-100 transition-all duration-300 hover:scale-105"
        >
          {open ? (
            <X className="h-5 w-5" strokeWidth={1.5} />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="lg:hidden border-t border-gray-100/80 bg-white/98 backdrop-blur-xl px-4 sm:px-6 pb-6 pt-3 space-y-1 mobile-menu-enter shadow-2xl glass-effect">
          {navLinks.map(({ href, label, icon: Icon }) => (
            href.startsWith('/') ? (
              <Link 
                key={href} 
                to={href} 
                onClick={() => setOpen(false)} 
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  navLabel(href) 
                    ? 'text-[#068374] font-semibold bg-[#068374]/10' 
                    : 'text-gray-700 hover:text-[#068374] hover:bg-gray-50/80'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={1.5} />
                {label}
                {navLabel(href) && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#068374]" />
                )}
              </Link>
            ) : (
              <a 
                key={href} 
                href={href} 
                onClick={() => setOpen(false)} 
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  navLabel(href) 
                    ? 'text-[#068374] font-semibold bg-[#068374]/10' 
                    : 'text-gray-700 hover:text-[#068374] hover:bg-gray-50/80'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={1.5} />
                {label}
                {navLabel(href) && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#068374]" />
                )}
              </a>
            )
          ))}

          {/* Mobile Notification Link */}
          {isAuthenticated && (
            <Link 
              to="/notifications" 
              onClick={() => setOpen(false)} 
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-700 hover:text-[#068374] hover:bg-gray-50/80 no-underline transition-all duration-300 relative"
            >
              <Bell className="h-5 w-5 text-[#068374]" strokeWidth={1.5} />
              <span>Notifications</span>
              {totalUnread > 0 && (
                <span className="ml-auto bg-gradient-to-r from-[#068374] to-[#0a9e8a] text-white text-[10px] font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center shadow-md">
                  {totalUnread > 99 ? '99+' : totalUnread}
                </span>
              )}
            </Link>
          )}

          <div className="pt-3 mt-2 border-t border-gray-100/80 flex flex-col gap-1.5">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-3 px-4 py-3">
                  <Link 
                    to="/compte" 
                    onClick={() => setOpen(false)} 
                    className="flex-1 flex items-center gap-2.5 text-gray-700 hover:text-[#068374] py-2 px-3 rounded-xl hover:bg-gray-50/80 transition-all duration-300 justify-center"
                  >
                    {profilePhoto ? (
                      <img src={profilePhoto} alt="" className="w-8 h-8 rounded-full object-cover border-2 border-[#068374]/30" />
                    ) : (
                      <User className="h-5 w-5" strokeWidth={1.5} />
                    )}
                    <span className="font-medium">Compte</span>
                  </Link>
                  <Link
                    to="/compte?tab=chat"
                    onClick={() => setOpen(false)}
                    className="relative flex-1 flex items-center justify-center gap-2.5 text-gray-700 hover:text-[#068374] py-2 px-3 rounded-xl hover:bg-gray-50/80 transition-all duration-300"
                  >
                    <MessageSquare className="h-5 w-5" strokeWidth={1.5} />
                    <span className="font-medium">Messages</span>
                    {unreadConversations > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center shadow-md">
                        {unreadConversations}
                      </span>
                    )}
                  </Link>
                </div>
                <button 
                  onClick={() => { logout(); setOpen(false) }} 
                  className="flex items-center justify-center gap-2.5 text-gray-500 hover:text-red-600 py-3 px-4 rounded-xl hover:bg-red-50/50 transition-all duration-300 border-none bg-transparent cursor-pointer w-full font-medium"
                >
                  <LogOut className="h-5 w-5" strokeWidth={1.5} /> Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link to="/compte" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:text-[#068374] hover:bg-gray-50/80 transition-all duration-300">
                  <User className="h-5 w-5" strokeWidth={1.5} /> Mon compte
                </Link>
                <Link to="/connexion" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:text-[#068374] hover:bg-gray-50/80 transition-all duration-300">
                  <LogIn className="h-5 w-5" strokeWidth={1.5} /> Connexion
                </Link>
                <Link to="/inscription" onClick={() => setOpen(false)} className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#D4722A] to-[#c05a1a] text-white px-4 py-3.5 rounded-xl font-semibold hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-300 shadow-md">
                  <UserPlus className="h-5 w-5" strokeWidth={1.5} /> S'inscrire
                </Link>
              </>
            )}
            <a 
              href="#publier" 
              onClick={() => setOpen(false)} 
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#d55924] to-[#c04e1f] text-white px-4 py-3.5 rounded-xl font-semibold hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-300 shadow-md"
            >
              <Sparkles className="h-5 w-5" strokeWidth={1.5} />
              Publier un Bien
            </a>
          </div>
        </div>
      )}
    </nav>
  )
}

export default NavBar