import { Component } from 'react'
import logoSrc from '../assets/ChezMoiTogo.jpeg'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error) {
    console.error('ErrorBoundary caught:', error)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex flex-col bg-gray-50">
          <nav className="fixed top-0 left-0 w-full bg-white/95 backdrop-blur-sm shadow-sm z-50 border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center">
              <a href="/" className="flex items-center gap-2 shrink-0">
                <img src={logoSrc} alt="ChezMoiTogo" className="h-9 sm:h-10 w-auto" />
                <span className="text-lg text-[#068374] sm:text-xl font-bold whitespace-nowrap">
                  Chez<span className="text-[#d55924]">Moi</span>Togo
                </span>
              </a>
            </div>
          </nav>
          <div className="flex-1 flex items-center justify-center px-4 pt-16">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Oups, une erreur est survenue</h2>
              <p className="text-sm text-gray-500 mb-6">Un problème inattendu s'est produit. Rechargez la page ou revenez à l'accueil.</p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => window.location.reload()}
                  className="px-5 py-2.5 rounded-xl bg-[#068374] text-white text-sm font-semibold border-none cursor-pointer hover:opacity-90 transition-opacity"
                >
                  Recharger la page
                </button>
                <a
                  href="/"
                  className="px-5 py-2.5 rounded-xl bg-gray-100 text-gray-700 text-sm font-semibold no-underline hover:bg-gray-200 transition-colors"
                >
                  Accueil
                </a>
              </div>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
