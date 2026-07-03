import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Target, Eye, Heart, Shield, Users, Building, Home, Star, Award, TrendingUp } from 'lucide-react'
import { getListings, getNeighborhoods } from '../api'

const values = [
  { icon: Shield, title: 'Transparence', text: 'Pas d\'intermédiaire caché. Chaque annonce est vérifiée avant publication pour garantir sa fiabilité.' },
  { icon: Heart, title: 'Confiance', text: 'Nous construisons une communauté de confiance où propriétaires et locataires interagissent en toute sérénité.' },
  { icon: Target, title: 'Accessibilité', text: 'L\'immobilier pour tous, sans frais cachés. La recherche de logement devient simple et gratuite.' },
  { icon: Eye, title: 'Innovation', text: 'Une plateforme moderne adaptée au marché togolais, avec des outils pensés pour les besoins locaux.' },
]

const timeline = [
  { year: '2024', title: 'Naissance du projet', text: 'ChezMoiTogo est né d\'un constat : trouver un logement à Lomé est trop compliqué. Nous décidons d\'y remédier.' },
  { year: '2025', title: 'Lancement officiel', text: 'La plateforme ouvre ses portes avec des centaines d\'annonces vérifiées dans toute la région de Lomé.' },
  { year: '2026', title: 'Cap vers l\'avenir', text: 'Des milliers d\'utilisateurs nous font confiance. Nous étendons notre couverture pour connecter toujours plus de monde.' },
]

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

const FadeIn = ({ children, delay = 0 }) => {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); obs.disconnect() }
    }, { threshold: 0.15 })
    setTimeout(() => obs.observe(el), 1)
    return () => obs.disconnect()
  }, [])

  return (
    <div ref={ref} className={`transition-all duration-700 ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

const APropos = () => {
  const [listingsCount, setListingsCount] = useState(0)
  const [neighborhoodsCount, setNeighborhoodsCount] = useState(0)
  const [verifiedPct, setVerifiedPct] = useState(0)

  useEffect(() => {
    getListings().then(data => {
      if (data && data.length > 0) {
        setListingsCount(data.length)
        const verified = data.filter(item => item.moderation_status === 'published' || item.badge === 'Vérifié').length
        setVerifiedPct(Math.round((verified / data.length) * 100))
      }
    }).catch(() => {})
    getNeighborhoods().then(data => {
      if (data && data.length > 0) setNeighborhoodsCount(data.length)
    }).catch(() => {})
  }, [])

  const stats = [
    { value: listingsCount || 1200, suffix: '+', label: 'Annonces actives', icon: Home },
    { value: verifiedPct || 95, suffix: '%', label: 'Annonces vérifiées', icon: Award },
    { value: neighborhoodsCount || 14, suffix: '', label: 'Quartiers couverts', icon: Building },
  ]

  return (
  <>
    <style>{`
      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-12px); }
      }
      @keyframes pulse-glow {
        0%, 100% { box-shadow: 0 0 20px rgba(6, 131, 116, 0.2); }
        50% { box-shadow: 0 0 40px rgba(6, 131, 116, 0.4); }
      }
      .animate-float { animation: float 4s ease-in-out infinite; }
      .animate-pulse-glow { animation: pulse-glow 3s ease-in-out infinite; }
      .value-card:hover .value-icon { transform: scale(1.1) rotate(-6deg); }
      .value-icon { transition: transform 0.3s ease; }
    `}</style>

    <div className="bg-linear-to-br from-[#032824] via-[#034d44] to-[#fbfbfb] pt-20 pb-20 px-4 sm:px-6 md:px-8 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-40 h-40 bg-white rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-60 h-60 bg-brand-orange rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>
      <div className="max-w-4xl mx-auto relative">
        <Link to="/" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-sm font-medium text-white hover:bg-white/20 transition-all mb-8">
          <ArrowLeft className="h-4 w-4" /> Retour à l'accueil
        </Link>
        <div className="flex flex-col md:flex-row md:items-center gap-8">
          <div className="flex-1">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">Qui sommes-nous ?</span>
            <h1 className="text-4xl sm:text-5xl font-bold text-white mt-2 leading-tight">À propos de <span className="text-brand-orange">ChezMoiTogo</span></h1>
            <p className="text-white/70 mt-4 max-w-xl text-lg leading-relaxed">
              La première plateforme immobilière 100% togolaise qui connecte directement propriétaires et demandeurs de logement à Lomé et dans toute la région.
            </p>
          </div>
          <div className="hidden md:flex items-center justify-center w-32 h-32 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 animate-float">
            <Home className="h-14 w-14 text-brand-orange" />
          </div>
        </div>
      </div>
    </div>

    <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 mt-12 pb-16">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-20">
        {stats.map((s, i) => (
          <div key={s.label} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 text-center hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-brand-green/10 flex items-center justify-center">
              <s.icon className="h-6 w-6 text-brand-green" />
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold text-gray-900">
              <AnimatedCounter value={s.value} suffix={s.suffix} />
            </div>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <FadeIn>
        <div className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">Notre mission</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-2">Simplifier la recherche de logement au Togo</h2>
          <p className="text-gray-500 mt-4 max-w-2xl mx-auto text-lg">
            Nous croyons que trouver un logement ne devrait pas être un parcours du combattant. 
            ChezMoiTogo rend la recherche immobilière transparente, rapide et accessible à tous.
          </p>
        </div>
      </FadeIn>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
        {values.map((v, i) => (
          <FadeIn key={v.title} delay={i * 100}>
            <div className="value-card bg-white rounded-2xl shadow-md border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 group h-full">
              <div className="value-icon w-12 h-12 rounded-xl bg-brand-green/10 flex items-center justify-center mb-4 group-hover:bg-brand-green group-hover:text-white transition-all duration-300">
                <v.icon className="h-6 w-6 text-brand-green group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{v.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{v.text}</p>
            </div>
          </FadeIn>
        ))}
      </div>

      <FadeIn>
        <div className="bg-linear-to-br from-[#032824] to-[#034d44] rounded-3xl p-8 sm:p-12 mb-20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-brand-orange/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-60 h-60 bg-white/5 rounded-full blur-3xl"></div>
          <div className="relative flex flex-col md:flex-row md:items-center gap-8">
            <div className="flex-1">
              <h3 className="text-2xl sm:text-3xl font-bold text-white">Prêt à trouver votre Chez-vous ?</h3>
              <p className="text-white/70 mt-3 max-w-lg">Rejoignez des milliers de Togolais qui utilisent ChezMoiTogo pour trouver leur logement idéal.</p>
            </div>
            <Link to="/" className="btn bg-brand-orange hover:bg-[#c44d1e] text-white border-none rounded-xl px-8 py-3 h-auto text-base font-bold shadow-lg shrink-0">
              Commencer la recherche
            </Link>
          </div>
        </div>
      </FadeIn>

      <FadeIn>
        <div className="mb-16">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">Notre histoire</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-2">Comment tout a commencé</h2>
          </div>
          <div className="relative">
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-brand-green/20 -translate-x-1/2 hidden md:block"></div>
            <div className="space-y-8">
              {timeline.map((t, i) => (
                <div key={t.year} className={`relative flex flex-col md:flex-row items-start gap-6 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                  <div className="hidden md:flex flex-1 justify-end pr-8">
                    {i % 2 === 0 && (
                      <div className="text-right">
                        <span className="text-4xl font-black text-brand-green/20">{t.year}</span>
                      </div>
                    )}
                  </div>
                  <div className="relative z-10 flex items-center justify-center w-8 h-8 rounded-full bg-brand-green shadow-md shrink-0 ml-0 md:ml-0">
                    <div className="w-3 h-3 rounded-full bg-white"></div>
                  </div>
                  <div className="hidden md:flex flex-1 pl-8">
                    {i % 2 !== 0 && (
                      <div className="text-left">
                        <span className="text-4xl font-black text-brand-green/20">{t.year}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 bg-white rounded-2xl shadow-md border border-gray-100 p-6 md:mt-0">
                    <span className="inline-block text-sm font-bold text-brand-green bg-brand-green/10 px-3 py-1 rounded-full mb-3">{t.year}</span>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{t.title}</h3>
                    <p className="text-sm text-gray-500">{t.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </FadeIn>
    </div>
  </>
  )
}

export default APropos
