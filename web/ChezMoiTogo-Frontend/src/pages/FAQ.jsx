import { useState } from 'react'
import { ChevronDown, ChevronUp, ArrowLeft, Search, MessageCircle, Shield, Heart, User, AlertTriangle, Edit3, Eye, Smartphone } from 'lucide-react'
import { Link } from 'react-router-dom'
import villaCover from '../assets/villa-cover.jpg'
import villaCoverWebp from '../assets/villa-cover.webp'
import villaCoverSm from '../assets/villa-cover-sm.jpg'

const categories = [
  {
    label: 'Recherche & contact',
    icon: <Search className="h-5 w-5" />,
    faqs: [
      { q: 'Comment contacter un propriétaire ?', r: 'Il vous suffit de cliquer sur le bouton "Appeler" ou "WhatsApp" depuis l\'annonce qui vous intéresse. Vous serez mis en relation directement avec le propriétaire, sans intermédiaire.' },
      { q: 'Comment savoir si une annonce est toujours disponible ?', r: 'Les annonces sont retirées automatiquement une fois qu\'elles ne sont plus actives. Si l\'annonce est visible, elle est théoriquement toujours disponible. Nous vous recommandons de contacter le propriétaire pour confirmation.' }
    ]
  },
  {
    label: 'Confiance & sécurité',
    icon: <Shield className="h-5 w-5" />,
    faqs: [
      { q: 'Les annonces sont-elles vérifiées ?', r: 'Oui, chaque annonce est examinée par notre équipe avant publication pour garantir leur sérieux et leur conformité. Les annonces vérifiées sont signalées par un badge "Vérifié".' },
      { q: 'Que faire si une annonce me semble suspecte ?', r: 'Si vous avez un doute sur une annonce, vous pouvez nous la signaler par email à support@chezmoitogo.com. Nous examinerons le signalement et prendrons les mesures nécessaires.' }
    ]
  },
  {
    label: 'Compte & favoris',
    icon: <User className="h-5 w-5" />,
    faqs: [
      { q: 'Comment créer un compte ?', r: 'Cliquez sur "Connexion" dans le menu, entrez votre numéro de téléphone, vous recevrez un code OTP par SMS ou WhatsApp. Saisissez le code pour valider votre compte. Aucun mot de passe n\'est nécessaire.' },
      { q: 'Puis-je sauvegarder mes annonces favorites ?', r: 'Oui, vous pouvez ajouter des annonces à vos favoris en cliquant sur le cœur. Si vous êtes connecté, vos favoris sont sauvegardés sur votre compte. Sinon, ils sont stockés localement dans votre navigateur.' }
    ]
  },
  {
    label: 'Application mobile',
    icon: <Smartphone className="h-5 w-5" />,
    faqs: [
      { q: 'Proposez-vous une application mobile ?', r: 'Oui, ChezMoiTogo est accessible depuis votre navigateur mobile avec une expérience optimisée. Une application native est en cours de développement.' }
    ]
  }
]

const Question = ({ q, r, open, onToggle }) => (
  <div className="border border-gray-100 rounded-xl overflow-hidden bg-white shadow-xs hover:shadow-sm transition-shadow">
    <button onClick={onToggle} className="w-full flex items-center justify-between p-4 sm:p-5 text-left bg-white hover:bg-gray-50/50 transition-colors cursor-pointer border-none">
      <span className="font-medium text-gray-800 text-sm sm:text-base pr-4">{q}</span>
      {open ? <ChevronUp className="h-5 w-5 text-brand-green shrink-0" /> : <ChevronDown className="h-5 w-5 text-gray-300 shrink-0" />}
    </button>
    {open && (
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 text-sm text-gray-500 leading-relaxed border-t border-gray-50 pt-3">
        {r}
      </div>
    )}
  </div>
)

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null)
  const [activeCategory, setActiveCategory] = useState(0)

  const currentCategory = categories[activeCategory]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative overflow-hidden pt-20 pb-16 px-4 sm:px-6 md:px-8 bg-[#032824]">
        <div className="absolute inset-0 z-0">
          <picture>
            <source srcSet={villaCoverWebp} type="image/webp" media="(min-width: 641px)" />
            <source srcSet={villaCoverSm} type="image/jpeg" media="(max-width: 640px)" />
            <img src={villaCover} alt="" className="w-full h-full object-cover" aria-hidden="true" />
          </picture>
          <div className="absolute inset-0 bg-linear-to-b from-[#032824]/90 via-[#032824]/70 to-[#032824]/95 backdrop-blur-[2px]"></div>
        </div>
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">Questions fréquentes</span>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mt-2 leading-tight">FAQ</h1>
          <p className="text-white/70 mt-3 max-w-lg mx-auto">Tout ce que vous devez savoir sur ChezMoiTogo. Une question ? La réponse est probablement ici.</p>
        </div>
      </div>

      <div className="max-w-8xl mx-auto px-4 sm:px-6 md:px-8 -mt-8 pb-16">
        <Link to="/" className="inline-flex items-center relative z-50 mt-3 gap-2 px-4 py-2 rounded-full bg-white border border-gray-200 shadow-xs text-sm font-medium text-gray-700 hover:text-brand-green hover:border-brand-green/30 hover:shadow-sm transition-all mb-6">
          <ArrowLeft className="h-4 w-4" /> Retour
        </Link>
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat, i) => (
            <button key={i} onClick={() => { setActiveCategory(i); setOpenIndex(null) }} className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border cursor-pointer transition-all ${activeCategory === i ? 'bg-brand-green text-white border-brand-green shadow-sm' : 'bg-white text-gray-600 border-gray-200 hover:border-brand-green hover:text-brand-green'}`}>
              {cat.icon}
              {cat.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {currentCategory.faqs.map((faq, i) => {
            const globalIndex = categories.slice(0, activeCategory).reduce((acc, c) => acc + c.faqs.length, 0) + i
            return (
              <Question key={globalIndex} q={faq.q} r={faq.r} open={openIndex === globalIndex} onToggle={() => setOpenIndex(openIndex === globalIndex ? null : globalIndex)} />
            )
          })}
        </div>

        <div className="text-center mt-12 p-8 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <MessageCircle className="h-8 w-8 text-brand-orange mx-auto mb-3" />
          <h3 className="text-lg font-bold text-gray-900 mb-1">Vous ne trouvez pas votre réponse ?</h3>
          <p className="text-sm text-gray-500 mb-4">Notre équipe est là pour vous aider.</p>
          <a href="mailto:support@chezmoitogo.com" className="inline-flex items-center gap-2 bg-brand-green text-white px-6 py-2.5 rounded-xl font-medium hover:bg-brand-green/90 transition-colors text-sm">
            <MessageCircle className="h-4 w-4" /> Nous contacter
          </a>
        </div>
      </div>
    </div>
  )
}

export default FAQ
