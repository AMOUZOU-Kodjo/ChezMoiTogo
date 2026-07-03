import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Smartphone, Download, CheckCircle, Share2 } from 'lucide-react'
import logoSrc from '../assets/ChezMoiTogo.jpeg'

const Telechargement = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [installed, setInstalled] = useState(false)
  const [showFallback, setShowFallback] = useState(false)
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handler)

    const onAppInstalled = () => {
      setInstalled(true)
      setDeferredPrompt(null)
    }
    window.addEventListener('appinstalled', onAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
      window.removeEventListener('appinstalled', onAppInstalled)
    }
  }, [])

  const handleDownload = async () => {
    if (isStandalone || installed) {
      return
    }
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const result = await deferredPrompt.userChoice
      if (result.outcome === 'accepted') {
        setInstalled(true)
      }
      setDeferredPrompt(null)
    } else {
      setShowFallback(true)
    }
  }

  return (
    <section className="min-h-screen bg-gray-50 pt-24 pb-16 px-4 sm:px-6 md:px-8">
      <div className="max-w-3xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm border border-gray-200 text-sm font-medium text-gray-600 hover:text-brand-green hover:border-brand-green/30 transition-all mb-8">
          <ArrowLeft className="h-4 w-4" /> Retour à l'accueil
        </Link>

        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-linear-to-br from-brand-green to-[#03544b] p-8 sm:p-12 text-center">
            <img src={logoSrc} alt="ChezMoiTogo" className="h-12 w-auto mx-auto mb-4" />
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Télécharger l'application</h1>
            <p className="text-white/70 mt-2 text-sm">Publiez et gérez vos annonces depuis votre mobile.</p>
          </div>

          <div className="p-8 sm:p-12 space-y-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleDownload}
                className="flex-1 flex items-center justify-center gap-3 bg-gray-900 text-white hover:bg-gray-800 rounded-xl px-6 py-4 font-semibold transition-all border-none cursor-pointer"
              >
                {isStandalone || installed ? (
                  <><CheckCircle className="h-6 w-6 text-green-400" /> Application installée</>
                ) : (
                  <><Download className="h-6 w-6" /> Télécharger l'application</>
                )}
              </button>
            </div>

            {showFallback && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
                <p className="font-semibold mb-1 flex items-center gap-2">
                  <Share2 className="h-4 w-4" /> Installation manuelle
                </p>
                <p className="text-amber-700">
                  Ouvrez ce site dans Chrome ou Edge, appuyez sur le menu
                  <span className="inline-flex items-center gap-1 mx-1 px-2 py-0.5 bg-white rounded text-xs font-bold">
                    <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
                    Menu
                  </span>
                  puis sélectionnez <strong>"Installer l'application"</strong> ou <strong>"Ajouter à l'écran d'accueil"</strong>.
                </p>
              </div>
            )}

            {!showFallback && !isStandalone && !installed && (
              <p className="text-xs text-gray-400 text-center">
                Compatible Chrome, Edge et Samsung Internet sur mobile et desktop.
              </p>
            )}
            {isStandalone && (
              <p className="text-xs text-green-600 text-center">Vous utilisez déjà l'application installée.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Telechargement
