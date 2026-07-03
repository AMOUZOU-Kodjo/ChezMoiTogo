import { ArrowLeft, Database, Share2, Lock, Cookie, Clock, ShieldCheck, FileEdit } from 'lucide-react'
import { Link } from 'react-router-dom'
import villaCover from '../assets/villa-cover.jpg'
import villaCoverWebp from '../assets/villa-cover.webp'
import villaCoverSm from '../assets/villa-cover-sm.jpg'

const sections = [
  {
    icon: <Database className="h-5 w-5 text-brand-orange" />,
    title: 'Collecte des données',
    content: (
      <>
        <p>Nous collectons les données suivantes lorsque vous utilisez la plateforme ChezMoiTogo :</p>
        <ul className="mt-3 space-y-2">
          {['Nom et prénom', 'Numéro de téléphone', 'Adresse email', 'Adresse IP et données de navigation', 'Informations relatives aux annonces publiées ou consultées'].map((item, i) => (
            <li key={i} className="flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-brand-green mt-2 shrink-0" />{item}</li>
          ))}
        </ul>
      </>
    )
  },
  {
    icon: <Share2 className="h-5 w-5 text-brand-orange" />,
    title: 'Utilisation des données',
    content: (
      <>
        <p>Vos données sont utilisées pour :</p>
        <ul className="mt-3 space-y-2">
          {['Vous permettre de créer un compte et de publier des annonces', 'Faciliter la mise en relation entre propriétaires et demandeurs', 'Améliorer votre expérience utilisateur', 'Vous envoyer des notifications liées à vos annonces', 'Respecter nos obligations légales et réglementaires'].map((item, i) => (
            <li key={i} className="flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-brand-green mt-2 shrink-0" />{item}</li>
          ))}
        </ul>
      </>
    )
  },
  {
    icon: <Share2 className="h-5 w-5 text-brand-orange" />,
    title: 'Partage des données',
    content: (
      <>
        <p>Nous ne partageons pas vos données personnelles avec des tiers, sauf dans les cas suivants :</p>
        <ul className="mt-3 space-y-2">
          {['Lorsque vous publiez une annonce, votre numéro de téléphone est visible pour les personnes souhaitant vous contacter', "Si la loi nous y oblige (autorités judiciaires ou administratives)", 'Avec votre consentement explicite'].map((item, i) => (
            <li key={i} className="flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-brand-green mt-2 shrink-0" />{item}</li>
          ))}
        </ul>
      </>
    )
  },
  {
    icon: <Lock className="h-5 w-5 text-brand-orange" />,
    title: 'Sécurité des données',
    content: (
      <p>Nous mettons en œuvre des mesures techniques et organisationnelles appropriées pour protéger vos données personnelles contre tout accès non autorisé, modification, divulgation ou destruction.</p>
    )
  },
  {
    icon: <Cookie className="h-5 w-5 text-brand-orange" />,
    title: 'Cookies',
    content: (
      <p>La plateforme utilise des cookies essentiels au fonctionnement du service. Vous pouvez configurer votre navigateur pour refuser les cookies, mais certaines fonctionnalités pourraient être altérées.</p>
    )
  },
  {
    icon: <Clock className="h-5 w-5 text-brand-orange" />,
    title: 'Conservation des données',
    content: (
      <p>Vos données sont conservées pendant la durée nécessaire à la fourniture de nos services. Une fois votre compte supprimé, vos données sont effacées dans un délai de 30 jours, sauf obligation légale de conservation.</p>
    )
  },
  {
    icon: <ShieldCheck className="h-5 w-5 text-brand-orange" />,
    title: 'Vos droits',
    content: (
      <>
        <p>Conformément à la réglementation applicable, vous disposez des droits suivants :</p>
        <ul className="mt-3 space-y-2">
          {["Droit d'accès à vos données", 'Droit de rectification des données inexactes', "Droit à l'effacement de vos données", 'Droit à la limitation du traitement', 'Droit à la portabilité de vos données'].map((item, i) => (
            <li key={i} className="flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-brand-green mt-2 shrink-0" />{item}</li>
          ))}
        </ul>
        <p className="mt-4">Pour exercer ces droits, contactez-nous à <a href="mailto:support@chezmoitogo.com" className="text-brand-green hover:underline">support@chezmoitogo.com</a>.</p>
      </>
    )
  },
  {
    icon: <FileEdit className="h-5 w-5 text-brand-orange" />,
    title: 'Modification de la politique',
    content: (
      <p>Nous nous réservons le droit de modifier cette politique de confidentialité à tout moment. Les modifications vous seront notifiées par email ou via un message sur la plateforme.</p>
    )
  }
]

const PolitiqueConfidentialite = () => (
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
        <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">Protection des données</span>
        <h1 className="text-4xl sm:text-5xl font-bold text-white mt-2 leading-tight">Politique de confidentialité</h1>
        <p className="text-white/70 mt-3 max-w-xl">Nous attachons une grande importance à la protection de vos données personnelles. Découvrez comment nous les collectons, utilisons et protégeons.</p>
      </div>
    </div>

    <div className="max-w-8xl mx-auto px-4 sm:px-6 md:px-8 -mt-8 pb-16">
      <Link to="/" className="inline-flex items-center relative z-50 gap-2 px-4 mt-3 py-2 rounded-full bg-white border border-gray-200 shadow-xs text-sm font-medium text-gray-700 hover:text-brand-green hover:border-brand-green/30 hover:shadow-sm transition-all mb-6">
        <ArrowLeft className="h-4 w-4" /> Retour
      </Link>
      <div className="space-y-5">
        {sections.map((s, i) => (
          <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center shrink-0 mt-0.5">
                {s.icon}
              </div>
              <div className="min-w-0">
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

export default PolitiqueConfidentialite
