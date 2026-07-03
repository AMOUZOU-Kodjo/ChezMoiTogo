import { ArrowLeft, Building2, UserCheck, Server, Copyright, ShieldAlert, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import villaCover from '../assets/villa-cover.jpg'
import villaCoverWebp from '../assets/villa-cover.webp'
import villaCoverSm from '../assets/villa-cover-sm.jpg'

const sections = [
  {
    icon: <Building2 className="h-5 w-5 text-brand-orange" />,
    title: 'Éditeur de la plateforme',
    content: (
      <>
        <p>La plateforme <strong>ChezMoiTogo</strong> est éditée par :</p>
        <p className="mt-3"><strong>ChezMoiTogo SARL</strong><br />Lomé, Togo</p>
        <p className="mt-2">Email : <a href="mailto:support@chezmoitogo.com" className="text-brand-green hover:underline">support@chezmoitogo.com</a></p>
      </>
    )
  },
  {
    icon: <UserCheck className="h-5 w-5 text-brand-orange" />,
    title: 'Directeur de la publication',
    content: <p>Le Directeur de la publication est le représentant légal de ChezMoiTogo SARL.</p>
  },
  {
    icon: <Server className="h-5 w-5 text-brand-orange" />,
    title: 'Hébergement',
    content: (
      <>
        <p>La plateforme est hébergée par :</p>
        <p className="mt-3"><strong>Railway Corporation</strong><br />Email : <a href="mailto:support@railway.com" className="text-brand-green hover:underline">support@railway.com</a></p>
      </>
    )
  },
  {
    icon: <Copyright className="h-5 w-5 text-brand-orange" />,
    title: 'Propriété intellectuelle',
    content: (
      <p>L'ensemble des contenus présents sur la plateforme (textes, logos, images, icônes, etc.) est protégé par le droit d'auteur et les lois applicables au Togo. Toute reproduction ou représentation, totale ou partielle, sans autorisation préalable est interdite.</p>
    )
  },
  {
    icon: <ShieldAlert className="h-5 w-5 text-brand-orange" />,
    title: 'Responsabilité',
    content: (
      <p>Les annonces publiées sur ChezMoiTogo sont fournies directement par les propriétaires ou agences. La plateforme ne saurait être tenue responsable de l'exactitude des informations, de la qualité des biens ou des transactions entre utilisateurs. Il revient à chaque utilisateur de vérifier les informations avant toute transaction.</p>
    )
  },
  {
    icon: <Mail className="h-5 w-5 text-brand-orange" />,
    title: 'Contact',
    content: (
      <p>Pour toute question relative aux mentions légales, écrivez-nous à <a href="mailto:support@chezmoitogo.com" className="text-brand-green hover:underline">support@chezmoitogo.com</a>. Nous nous engageons à vous répondre sous 48 heures ouvrées.</p>
    )
  }
]

const MentionsLegales = () => (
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
      <div className="relative z-10 max-w-3xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">Informations légales</span>
        <h1 className="text-4xl sm:text-5xl font-bold text-white mt-2 leading-tight">Mentions légales</h1>
        <p className="text-white/70 mt-3 max-w-xl">Conformément aux dispositions légales en vigueur au Togo, voici les informations relatives à l'éditeur de la plateforme ChezMoiTogo.</p>
      </div>
    </div>

    <div className="max-w-8xl mx-auto px-4 sm:px-6 md:px-8 -mt-8 pb-16">
      <Link to="/" className="inline-flex items-center gap-2 relative z-50 mt-3 px-4 py-2 rounded-full bg-white border border-gray-200 shadow-xs text-sm font-medium text-gray-700 hover:text-brand-green hover:border-brand-green/30 hover:shadow-sm transition-all mb-6">
        <ArrowLeft className="h-4 w-4" /> Retour
      </Link>
      <div className="space-y-5">
        {sections.map((s, i) => (
          <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center shrink-0 mt-0.5">
                {s.icon}
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-3">{i + 1}. {s.title}</h2>
                <div className="text-gray-600 text-sm leading-relaxed">{s.content}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="text-center text-xs text-gray-400 mt-10">Dernière mise à jour : juin 2026</p>
    </div>
  </div>
)

export default MentionsLegales
