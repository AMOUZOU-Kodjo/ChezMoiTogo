import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, User, Check, LoaderCircle, Lock, LogIn, AlertCircle, ArrowRight } from 'lucide-react'
import { loginWithPassword } from '../api'
import useAuth from '../hooks/useAuth'
import logoSrc from '../assets/ChezMoiTogo.jpeg'

const Connexion = () => {
  const navigate = useNavigate()
  const { user, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => { setVisible(true) }, [])

  const handlePasswordLogin = async (e) => {
    e.preventDefault()
    setError('')
    if (!email || !password) return
    setLoading(true)
    const result = await loginWithPassword(email, password)
    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }
    const token = result.token || result.access_token || ''
    login({ email, token, ...(result.user || {}) })
    setSuccess(true)
    setTimeout(() => {
      const role = result.user?.role || ''
      navigate(role === 'admin' ? '/admin' : '/compte')
    }, 1500)
  }

  if (user && !success) {
    return (
      <section className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-orange-50 flex items-center justify-center px-4 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-green/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-brand-orange/5 rounded-full blur-3xl" />
        <div className={`max-w-sm w-full text-center transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/50">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-green to-emerald-400 flex items-center justify-center mx-auto mb-6 shadow-lg">
              <User className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Connecté</h2>
            <p className="text-gray-500 mb-8">{user.identifier || user.email}</p>
            <Link to="/compte" className="btn bg-gradient-to-r from-brand-green to-emerald-500 hover:from-emerald-600 hover:to-brand-green text-white border-none w-full mb-3 h-12 rounded-xl text-sm font-semibold shadow-md hover:shadow-lg transition-all">
              Mon compte
            </Link>
            <Link to="/" className="btn bg-gray-100 hover:bg-gray-200 text-gray-700 border-none w-full h-12 rounded-xl text-sm font-medium transition-all">
              Retour à l'accueil
            </Link>
          </div>
        </div>
      </section>
    )
  }

  if (success) {
    return (
      <section className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-orange-50 flex items-center justify-center px-4 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-green/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-brand-orange/5 rounded-full blur-3xl" />
        <div className="max-w-sm w-full text-center animate-[fadeIn_0.5s_ease-out]">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-green to-emerald-400 flex items-center justify-center mx-auto mb-4 shadow-lg animate-[scaleIn_0.5s_ease-out]">
            <Check className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Connexion réussie !</h2>
          <p className="text-sm text-gray-500">Redirection en cours...</p>
        </div>
      </section>
    )
  }

  return (
    <section className="max-h-screen bg-gradient-to-br from-emerald-50 via-white to-orange-50 flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-green/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-brand-orange/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 left-10 w-32 h-32 bg-emerald-100/40 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-1/3 right-10 w-32 h-32 bg-orange-100/40 rounded-full blur-2xl pointer-events-none" />

      <div className={`max-w-md mt-15 w-full  transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/50">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2.5 no-underline">
              <div className="relative">
                <img src={logoSrc} alt="ChezMoiTogo" className="h-10 w-10 rounded-xl object-cover shadow-sm" />
              </div>
              <div>
                <span className="text-xl text-[#068374] font-bold">Chez<span className="text-brand-orange">Moi</span>Togo</span>
              </div>
            </Link>
          </div>

          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Content de vous revoir</h1>
            <p className="text-gray-500 text-sm">Connectez-vous à votre compte</p>
          </div>

          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div className="relative group">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-brand-green transition-colors" />
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Adresse email"
                className="w-full h-12 pl-10 pr-4 rounded-xl border border-gray-200 bg-gray-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green focus:bg-white transition-all"
                required
              />
            </div>
            <div className="relative group">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-brand-green transition-colors" />
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Mot de passe"
                className="w-full h-12 pl-10 pr-4 rounded-xl border border-gray-200 bg-gray-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green focus:bg-white transition-all"
                required
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer">
                <input type="checkbox" className="rounded border-gray-300 text-brand-green focus:ring-brand-green/30 h-4 w-4" />
                Se souvenir de moi
              </label>
              <Link to="/mot-de-passe-oublie" className="text-sm text-brand-green font-medium hover:text-emerald-700 transition-colors">
                Mot de passe oublié ?
              </Link>
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl px-4 py-3 animate-[fadeIn_0.3s_ease-out]">
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email || !password}
              className="btn bg-gradient-to-r from-brand-green to-emerald-500 hover:from-emerald-600 hover:to-brand-green text-white border-none w-full h-12 rounded-xl text-sm font-semibold disabled:opacity-50 shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <LoaderCircle className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  Se connecter <LogIn className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-4 text-xs text-gray-400 bg-white/80">ou</span>
            </div>
          </div>

          <p className="text-center text-sm text-gray-500">
            Pas encore de compte ?{' '}
            <Link to="/inscription" className="text-brand-green font-semibold hover:text-emerald-700 transition-colors inline-flex items-center gap-1">
              Créer un compte <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          En vous connectant, vous acceptez nos{' '}
          <Link to="/conditions" className="underline hover:text-gray-500">conditions d'utilisation</Link>
        </p>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </section>
  )
}

export default Connexion
