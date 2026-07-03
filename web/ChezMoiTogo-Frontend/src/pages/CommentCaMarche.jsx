import { useEffect, useRef, useState } from 'react'
import { Search, FileText, MessageSquare, Key, ArrowDown } from 'lucide-react'

const steps = [
  {
    number: "01",
    icon: <Search className="h-6 w-6" />,
    title: "Recherchez",
    description: "Utilisez les filtres par quartier, type de bien et budget pour trouver exactement ce qu'il vous faut."
  },
  {
    number: "02",
    icon: <FileText className="h-6 w-6" />,
    title: "Consultez",
    description: "Parcourez les photos, lisez la description complète et vérifiez les commodités disponibles."
  },
  {
    number: "03",
    icon: <MessageSquare className="h-6 w-6" />,
    title: "Contactez",
    description: "Contactez le propriétaire directement par WhatsApp ou par téléphone en un seul clic."
  },
  {
    number: "04",
    icon: <Key className="h-6 w-6" />,
    title: "Emménagez",
    description: "Visitez le bien et signez votre contrat - sans intermédiaire caché, sans frais."
  }
]

const StepCard = ({ step, index, visible }) => {
  const delay = index * 150
  return (
    <div
      className={`relative flex flex-col p-6 sm:p-7 rounded-2xl bg-white border border-gray-100 shadow-sm transition-all duration-700 ease-out group hover:shadow-lg hover:-translate-y-1 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between mb-5">
        <div className="w-12 h-12 rounded-xl bg-brand-green/10 flex items-center justify-center transition-all duration-300 group-hover:bg-brand-green group-hover:scale-110 group-hover:shadow-md">
          <span className="text-brand-green transition-colors duration-300 group-hover:text-white">{step.icon}</span>
        </div>
        <span className="text-5xl font-black text-brand-orange/10 select-none leading-none">{step.number}</span>
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed flex-1">{step.description}</p>
      <div className="mt-4 pt-4 border-t border-gray-50 flex items-center gap-2 text-xs font-medium text-brand-green opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <span>En savoir plus</span>
        <ArrowDown className="h-3 w-3" />
      </div>
    </div>
  )
}

const CommentCaMarche = () => {
  const sectionRef = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect() } },
      { threshold: 0.15 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section id="comment-ca-marche" ref={sectionRef} className="bg-gradient-to-b from-brand-green/5 via-white to-brand-green/5 pt-28 pb-20 px-4 sm:px-6 md:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className={`inline-block text-xs font-bold uppercase tracking-[0.2em] text-brand-orange transition-all duration-700 ${visible ? 'opacity-100' : 'opacity-0'}`}>
            Simple & Rapide
          </span>
          <h2 className={`text-3xl sm:text-4xl font-bold text-gray-900 mt-3 transition-all duration-700 delay-100 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            Comment ça marche ?
          </h2>
          <p className={`text-gray-500 mt-3 max-w-xl mx-auto transition-all duration-700 delay-200 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            Trouver un logement à Lomé n'a jamais été aussi simple.
          </p>
        </div>

        <div className="relative">
          <div className="hidden lg:block absolute top-1/2 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-brand-green/30 via-brand-orange/30 to-brand-green/30 -translate-y-1/2 z-0" />

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6 lg:gap-7">
            {steps.map((step, idx) => (
              <StepCard key={idx} step={step} index={idx} visible={visible} />
            ))}
          </div>
        </div>

        <div className={`text-center mt-16 transition-all duration-700 delay-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <a href="/annonces" className="inline-flex items-center gap-2 bg-brand-green hover:bg-[#03544b] text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-sm hover:shadow-md">
            <Key className="h-4 w-4" />
            Je cherche un logement
          </a>
        </div>
      </div>
    </section>
  )
}

export default CommentCaMarche
