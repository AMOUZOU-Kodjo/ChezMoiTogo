import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { 
  Smartphone, Camera, Sparkles, Clock, CheckCircle, 
  ArrowRight, Star, Users, Building, Zap, Shield,
  Download, ChevronRight, Globe, Award, TrendingUp
} from 'lucide-react'
import { getListings } from '../api'

// Composant d'animation au scroll
const useIntersectionObserver = (options = {}) => {
  const [isVisible, setIsVisible] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1, ...options }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [options])

  return [ref, isVisible]
}

// Composant de carte de bénéfice
const BenefitCard = ({ icon: Icon, title, description, delay = 0 }) => {
  const [ref, isVisible] = useIntersectionObserver()

  return (
    <div 
      ref={ref}
      className={`flex items-start gap-4 p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 transition-all duration-500 hover:bg-white/20 hover:scale-[1.02] hover:shadow-xl ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center shrink-0 group-hover:rotate-6 transition-transform duration-300">
        <Icon className="h-5 w-5 text-white" />
      </div>
      <div>
        <h4 className="font-semibold text-white text-sm">{title}</h4>
        <p className="text-gray-300 text-xs mt-0.5">{description}</p>
      </div>
    </div>
  )
}

// Composant de statistique
const StatItem = ({ value, label, icon: Icon, delay = 0 }) => {
  const [ref, isVisible] = useIntersectionObserver()

  return (
    <div 
      ref={ref}
      className={`text-center transition-all duration-700 ${
        isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-center gap-2 mb-1">
        <Icon className="h-5 w-5 text-brand-orange" />
        <span className="text-3xl font-bold text-white">{value}</span>
      </div>
      <p className="text-xs text-gray-300">{label}</p>
    </div>
  )
}

const Publier = () => {
  const [listingsCount, setListingsCount] = useState(0)
  const [verifiedPct, setVerifiedPct] = useState(0)
  const [neighborhoodsCount, setNeighborhoodsCount] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [ref, isVisible] = useIntersectionObserver({ threshold: 0.2 })

  useEffect(() => {
    getListings().then(data => {
      if (data && data.length > 0) {
        setListingsCount(data.length)
        const verified = data.filter(item => item.moderation_status === 'published' || item.badge === 'Vérifié').length
        setVerifiedPct(Math.round((verified / data.length) * 100))
      }
    }).catch(() => {})
  }, [])

  // Effet de confetti au survol
  const handleHover = () => {
    setIsHovered(true)
    setShowConfetti(true)
    setTimeout(() => setShowConfetti(false), 1500)
  }

  const handleLeave = () => setIsHovered(false)

  return (
    <section 
      id="publier" 
      className="relative bg-gradient-to-b from-gray-50 to-white py-16 px-4 sm:px-6 md:px-8 min-h-screen flex items-center overflow-hidden"
    >
      {/* Decorative background elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-green/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-brand-orange/5 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-brand-green/5 to-brand-orange/5 rounded-full blur-3xl" />
        
        {/* Floating particles */}
        <div className="absolute top-20 right-20 animate-float-1">
          <div className="w-2 h-2 bg-brand-green/30 rounded-full" />
        </div>
        <div className="absolute bottom-40 left-20 animate-float-2">
          <div className="w-3 h-3 bg-brand-orange/30 rounded-full" />
        </div>
        <div className="absolute top-60 left-40 animate-float-3">
          <div className="w-1.5 h-1.5 bg-brand-green/20 rounded-full" />
        </div>
      </div>

      <div 
        ref={ref}
        className="w-full max-w-7xl mx-auto relative"
      >
        <div 
          className={`relative  bg-brand-green  rounded-3xl overflow-hidden shadow-2xl transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
          }`}
          onMouseEnter={handleHover}
          onMouseLeave={handleLeave}
        >
          {/* Gradient overlay with animation */}
          <div className="absolute inset-0  pointer-events-none" />
          
          {/* Animated border glow */}
          <div className={`absolute -inset-0.5  rounded-3xl blur-xl opacity-0 transition-opacity duration-500 ${
            isHovered ? 'opacity-20' : 'opacity-0'
          }`} />

          {/* Confetti effect */}
          {showConfetti && (
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="absolute animate-confetti"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    width: `${Math.random() * 8 + 4}px`,
                    height: `${Math.random() * 8 + 4}px`,
                    background: ['#FF6B35', '#FFD93D', '#6BCB77', '#4D96FF', '#FF6B6B'][Math.floor(Math.random() * 5)],
                    borderRadius: Math.random() > 0.5 ? '50%' : '2px',
                    animationDelay: `${Math.random() * 0.5}s`,
                    transform: `rotate(${Math.random() * 360}deg)`
                  }}
                />
              ))}
            </div>
          )}

          <div className="relative p-8 md:p-12 lg:p-16 z-10">
            {/* Badge supérieur */}
            <div className="flex justify-center md:justify-start mb-6">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/20 text-white text-xs font-medium animate-[pulse_2s_infinite]">
                <Sparkles className="h-3.5 w-3.5" />
                Nouveau ! Publication simplifiée
              </span>
            </div>

            <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
              {/* Colonne gauche - Contenu */}
              <div className="flex-1 space-y-6">
                <div className="text-center lg:text-left">
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
                    <span className="block">Publiez votre bien</span>
                    <span className="block text-brand-orange ">
                      en moins de 5 minutes
                    </span>
                  </h2>
                  <p className="text-gray-200 text-sm md:text-base mt-4 leading-relaxed max-w-lg mx-auto lg:mx-0">
                    Téléchargez l'application mobile{' '}
                    <span className="font-semibold text-white">
                      Chez<span className="text-brand-orange">Moi</span>Togo
                    </span>
                    , photographiez vos pièces et publiez instantanément.
                  </p>
                </div>

                {/* Bénéfices */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <BenefitCard 
                    icon={Camera}
                    title="Photo facile"
                    description="Scannez et publiez en un clic"
                    delay={100}
                  />
                  <BenefitCard 
                    icon={Clock}
                    title="Rapide"
                    description="Moins de 5 minutes chrono"
                    delay={200}
                  />
                  <BenefitCard 
                    icon={CheckCircle}
                    title="100% Gratuit"
                    description="3 premiers mois offerts"
                    delay={300}
                  />
                  <BenefitCard 
                    icon={Users}
                    title="Large audience"
                    description="Des milliers de visiteurs par jour"
                    delay={400}
                  />
                </div>

                {/* Statistiques */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
                  <StatItem 
                    value={`${listingsCount}+`}
                    label="Annonces publiées"
                    icon={Building}
                    delay={500}
                  />
                  <StatItem 
                    value={`${verifiedPct}%`}
                    label="Annonces vérifiées"
                    icon={Award}
                    delay={600}
                  />
                  <StatItem 
                    value="24/7" 
                    label="Support disponible"
                    icon={Shield}
                    delay={700}
                  />
                </div>
              </div>

              {/* Colonne droite - CTA */}
              <div className="flex flex-col items-center lg:items-end gap-4 w-full lg:w-auto">
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-brand-orange to-yellow-400 rounded-2xl blur opacity-0 group-hover:opacity-50 transition duration-500" />
                  <Link 
                    to="/telechargement"
                    className="relative inline-flex items-center gap-3 px-8 py-4 bg-white text-brand-green rounded-2xl font-bold shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer border-none text-base min-w-[220px] justify-center group"
                  >
                    <Smartphone className="h-5 w-5 shrink-0 group-hover:animate-bounce" />
                    Télécharger l'application
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
                
                <p className="text-xs text-gray-300 italic flex items-center gap-1.5">
                  <Globe className="h-3 w-3" />
                  * Bientôt disponible sur Android & iOS
                </p>

                {/* Badges de plateformes */}
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-sm border border-white/10">
                    <div className="w-4 h-4 bg-black/50 rounded-sm flex items-center justify-center">
                      <span className="text-[8px] font-bold text-white">AND</span>
                    </div>
                    <span className="text-xs text-gray-300">Android</span>
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-sm border border-white/10">
                    <div className="w-4 h-4 bg-black/50 rounded-sm flex items-center justify-center">
                      <span className="text-[8px] font-bold text-white">iOS</span>
                    </div>
                    <span className="text-xs text-gray-300">iOS</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer de la carte */}
            <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-gray-300">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-brand-orange" />
                  Publication instantanée
                </span>
                <span className="hidden sm:inline text-white/20">|</span>
                <span className="flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5 text-brand-orange" />
                  +45% de visibilité
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />
                  <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />
                  <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />
                  <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />
                  <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />
                </span>
                <span className="text-white/60">(4.9/5)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Styles d'animation personnalisés */}
      <style>{`
        @keyframes float-1 {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        @keyframes float-2 {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(-180deg); }
        }
        @keyframes float-3 {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-25px) rotate(90deg); }
        }
        @keyframes confetti {
          0% { transform: translateY(0) rotate(0deg) scale(1); opacity: 1; }
          100% { transform: translateY(-100px) rotate(720deg) scale(0); opacity: 0; }
        }
        .animate-float-1 {
          animation: float-1 6s ease-in-out infinite;
        }
        .animate-float-2 {
          animation: float-2 8s ease-in-out infinite;
        }
        .animate-float-3 {
          animation: float-3 7s ease-in-out infinite;
        }
        .animate-confetti {
          animation: confetti 1.5s ease-out forwards;
        }
      `}</style>
    </section>
  )
}

export default Publier