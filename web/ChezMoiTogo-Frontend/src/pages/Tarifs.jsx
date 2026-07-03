import { Check } from 'lucide-react'

const plans = [
  {
    id: "essentiel",
    category: "PARTICULIERS",
    name: "Essentiel",
    price: "Gratuit",
    badge: "3 mois offerts",
    features: [
      "Jusqu'à 5 annonces actives",
      "Publication standard",
      "Tableau de bord mobile",
      "Support communauté"
    ],
    buttonText: "Commencer gratuitement",
    isRecommended: false
  },
  {
    id: "pro",
    category: "AGENCES INDÉPENDANTES",
    name: "Pro",
    price: "Sur devis",
    badge: "3 mois offerts",
    features: [
      "Jusqu'à 15 annonces actives",
      "Statistiques de vues",
      "Badge vérifié",
      "Notifications WhatsApp",
      "Support prioritaire"
    ],
    buttonText: "Démarrer l'essai",
    isRecommended: true
  },
  {
    id: "agence",
    category: "GRANDES AGENCES",
    name: "Agence",
    price: "Sur devis",
    badge: "3 mois offerts",
    features: [
      "Annonces illimitées",
      "Multi-comptes",
      "Tableau de bord analytique",
      "Support dédié",
      "Mise en avant prioritaire"
    ],
    buttonText: "Nous contacter",
    isRecommended: false
  }
]

const Tarifs = () => (
  <section id="tarifs" className="bg-gray-50 py-20 px-4 sm:px-6 md:px-8 border-t border-gray-100 min-h-screen flex flex-col justify-center">
    <div className="max-w-7xl mx-auto w-full">
      
      {/* En-tête de la section */}
      <div className="text-center mb-16">
        <span className="text-sm font-bold uppercase tracking-widest text-brand-orange">
          Tarifs
        </span>
        <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-2">
          Publiez vos biens, développez votre activité
        </h2>
        <p className="text-gray-500 mt-4 max-w-xl mx-auto text-lg">
          Les 3 premiers mois sont entièrement gratuits pour tous les offreurs.
        </p>
      </div>

      {/* Grille des tarifs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center max-w-6xl mx-auto">
        {plans.map((plan) => (
          <div 
            key={plan.id} 
            className={`relative flex flex-col p-8 rounded-2xl transition-all duration-300 h-full ${
              plan.isRecommended 
                ? 'bg-brand-green shadow-2xl md:scale-105 z-10 text-white' 
                : 'bg-white border border-gray-200 shadow-sm hover:shadow-xl text-gray-800'
            }`}
          >
            {/* Badge "Recommandé" */}
            {plan.isRecommended && (
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-brand-orange text-white text-xs font-bold px-5 py-1.5 rounded-full uppercase tracking-widest shadow-md">
                Recommandé
              </span>
            )}
            
            {/* Informations du plan */}
            <div className="mb-8">
              <span className={`text-xs font-bold tracking-widest uppercase ${
                plan.isRecommended ? 'text-brand-orange' : 'text-brand-orange'
              }`}>
                {plan.category}
              </span>
              
              <h3 className={`text-3xl font-extrabold mt-2 ${
                plan.isRecommended ? 'text-white' : 'text-gray-900'
              }`}>
                {plan.name}
              </h3>
              
              <div className="mt-4">
                <span className={`text-2xl font-bold ${
                  plan.isRecommended ? 'text-white' : 'text-brand-green'
                }`}>
                  {plan.price}
                </span>
              </div>

              <span className={`inline-block mt-3 text-xs font-semibold px-3 py-1 rounded-full ${
                plan.isRecommended 
                  ? 'bg-white/20 text-white' 
                  : 'bg-brand-green/10 text-brand-green'
              }`}>
                {plan.badge}
              </span>
            </div>

            {/* Liste des fonctionnalités */}
            <ul className="space-y-4 flex-grow mb-8">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Check className={`h-5 w-5 shrink-0 mt-0.5 ${
                    plan.isRecommended ? 'text-brand-orange' : 'text-brand-green'
                  }`} />
                  <span className={`text-sm leading-tight ${
                    plan.isRecommended ? 'text-white/90' : 'text-gray-600'
                  }`}>
                    {feature}
                  </span>
                </li>
              ))}
            </ul>

            {/* Bouton d'action */}
            <button className={`w-full py-3.5 px-4 rounded-xl font-bold transition-colors duration-200 ${
              plan.isRecommended 
                ? 'bg-white text-brand-green hover:bg-gray-100 shadow-md' 
                : 'bg-brand-green text-white hover:bg-brand-green/90 shadow-sm'
            }`}>
              {plan.buttonText}
            </button>
          </div>
        ))}
      </div>
    </div>
  </section>
)

export default Tarifs