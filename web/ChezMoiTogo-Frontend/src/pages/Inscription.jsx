import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { User, Phone, Mail, ArrowLeft, Check, LoaderCircle, Home, Building, Building2, AlertCircle, ChevronRight, Lock } from 'lucide-react'
import { API_BASE, updateProfile } from '../api'
import useAuth from '../hooks/useAuth'
import logoSrc from '../assets/ChezMoiTogo.jpeg'

const STEPS = ['channel', 'otp', 'profile']
const STEP_LABELS = ['Contact', 'Vérification', 'Profil']

const Inscription = () => {
  const navigate = useNavigate()
  const { user, login } = useAuth()
  const [channel, setChannel] = useState('whatsapp')
  const [identifier, setIdentifier] = useState('')
  const [step, setStep] = useState('channel')
  const [code, setCode] = useState(Array(4).fill(''))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputsRef = useRef([])
  const [nom, setNom] = useState('')
  const [prenom, setPrenom] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('')
  const [visible, setVisible] = useState(false)

  useEffect(() => { setVisible(true) }, [step])

  const stepIndex = STEPS.indexOf(step)

  const sendOtp = async () => {
    setError('')
    setLoading(true)
    try {
      const params = new URLSearchParams({ identifier, channel })
      const res = await fetch(`${API_BASE}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Erreur')
      setStep('otp')
      setTimeout(() => inputsRef.current[0]?.focus(), 200)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const verifyOtp = async () => {
    setError('')
    setLoading(true)
    try {
      const params = new URLSearchParams({ identifier, channel, code: code.join('') })
      const res = await fetch(`${API_BASE}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || data.errors?.code?.[0] || 'Code invalide')
      const token = data.token || data.access_token || ''
      login({ identifier, token, ...(data.user || {}) })
      const u = data.user || {}
      setEmail(u.email || (channel === 'email' ? identifier : ''))
      setStep('profile')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleProfile = async (e) => {
    e.preventDefault()
    if (!nom || !prenom || !email || !password || !role) return
    if (password.length < 6) { setError('Le mot de passe doit contenir au moins 6 caractères'); return }
    setLoading(true)
    const apiRole = role === 'agence' ? 'offreur' : role
    const result = await updateProfile({ nom, prenom, email, password, password_confirmation: password, role: apiRole })
    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }
    login({ ...user, nom, prenom, role })
    setStep('success')
    setTimeout(() => navigate('/compte'), 1500)
  }

  const handleCodeChange = (idx, val) => {
    if (val && !/^\d$/.test(val)) return
    const newCode = [...code]
    newCode[idx] = val
    setCode(newCode)
    if (val && idx < 3) inputsRef.current[idx + 1]?.focus()
  }

  const handleCodeKey = (idx, e) => {
    if (e.key === 'Backspace' && !code[idx] && idx > 0) inputsRef.current[idx - 1]?.focus()
    if (e.key === 'Enter' && code.every(c => c)) verifyOtp()
  }

  const ProgressDots = () => (
    <div className="flex items-center justify-center gap-1 mb-6">
      {STEPS.map((s, i) => (
        <div key={s} className="flex items-center gap-1">
          <div className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${stepIndex >= i ? 'bg-brand-green' : 'bg-gray-200'}`} />
          {i < STEPS.length - 1 && (
            <div className={`w-8 h-0.5 transition-all duration-500 ${stepIndex > i ? 'bg-brand-green' : 'bg-gray-200'}`} />
          )}
        </div>
      ))}
    </div>
  )

  const header = () => (
    <div className="text-center mb-6">
      <Link to="/" className="inline-flex items-center gap-2.5 no-underline">
        <img src={logoSrc} alt="ChezMoiTogo" className="h-10 w-10 rounded-xl object-cover shadow-sm" />
        <span className="text-xl text-[#068374] font-bold">
          Chez<span className="text-brand-orange">Moi</span>Togo
        </span>
      </Link>
    </div>
  )

  if (step === 'success') {
    return (
      <section className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-orange-50 flex items-center justify-center px-4 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-green/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-brand-orange/5 rounded-full blur-3xl" />
        <div className="max-w-sm w-full text-center animate-[fadeIn_0.5s_ease-out]">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-green to-emerald-400 flex items-center justify-center mx-auto mb-4 shadow-lg animate-[scaleIn_0.5s_ease-out]">
            <Check className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Compte créé !</h2>
          <p className="text-sm text-gray-500">Redirection vers votre compte...</p>
        </div>
      </section>
    )
  }

  return (
    <section className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-orange-50 flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-green/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-brand-orange/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/4 left-10 w-32 h-32 bg-emerald-100/40 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-32 h-32 bg-orange-100/40 rounded-full blur-2xl pointer-events-none" />

      <div className={`max-w-md w-full transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/50">
          {header()}
          <ProgressDots />

          {step === 'channel' && (
            <div className="animate-[fadeIn_0.4s_ease-out]">
              <h1 className="text-2xl font-bold text-gray-900 text-center mb-1">Créer un compte</h1>
              <p className="text-gray-500 text-sm text-center mb-8">Choisissez votre moyen de réception du code</p>
              <form onSubmit={(e) => { e.preventDefault(); if (!identifier) return; sendOtp() }} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => { setChannel('whatsapp'); setIdentifier('') }} className={`flex flex-col items-center justify-center gap-2 h-20 rounded-xl border text-sm font-medium transition-all ${channel === 'whatsapp' ? 'border-brand-green bg-brand-green/5 text-brand-green shadow-sm' : 'border-gray-200 bg-gray-50/50 text-gray-600 hover:bg-gray-100 hover:border-gray-300'}`}>
                    <Phone className="h-5 w-5" /> WhatsApp
                  </button>
                  <button type="button" onClick={() => { setChannel('email'); setIdentifier('') }} className={`flex flex-col items-center justify-center gap-2 h-20 rounded-xl border text-sm font-medium transition-all ${channel === 'email' ? 'border-brand-green bg-brand-green/5 text-brand-green shadow-sm' : 'border-gray-200 bg-gray-50/50 text-gray-600 hover:bg-gray-100 hover:border-gray-300'}`}>
                    <Mail className="h-5 w-5" /> Email
                  </button>
                </div>
                <div className="relative group">
                  {channel === 'whatsapp' ? <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-brand-green transition-colors" /> : <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-brand-green transition-colors" />}
                  <input type={channel === 'email' ? 'email' : 'tel'} value={identifier} onChange={e => setIdentifier(channel === 'whatsapp' ? e.target.value.replace(/\D/g, '').slice(0, 12) : e.target.value)} placeholder={channel === 'whatsapp' ? 'Numéro de téléphone' : 'Adresse email'} className="w-full h-12 pl-10 pr-4 rounded-xl border border-gray-200 bg-gray-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green focus:bg-white transition-all" required />
                </div>
                {error && (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl px-4 py-3 animate-[fadeIn_0.3s_ease-out]">
                    <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
                    <p className="text-red-600 text-sm">{error}</p>
                  </div>
                )}
                <button type="submit" disabled={loading || !identifier} className="btn bg-gradient-to-r from-brand-green to-emerald-500 hover:from-emerald-600 hover:to-brand-green text-white border-none w-full h-12 rounded-xl text-sm font-semibold disabled:opacity-50 shadow-md hover:shadow-lg transition-all">
                  {loading ? <LoaderCircle className="h-5 w-5 animate-spin mx-auto" /> : 'Recevoir le code'}
                </button>
              </form>
              <p className="text-center text-sm text-gray-500 mt-6">
                Déjà un compte ?{' '}
                <Link to="/connexion" className="text-brand-green font-semibold hover:text-emerald-700 transition-colors inline-flex items-center gap-1">
                  Se connecter <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </p>
            </div>
          )}

          {step === 'otp' && (
            <div className="animate-[fadeIn_0.4s_ease-out]">
              <button onClick={() => setStep('channel')} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors">
                <ArrowLeft className="h-4 w-4" /> Modifier
              </button>
              <h1 className="text-2xl font-bold text-gray-900 text-center mb-1">Code de vérification</h1>
              <p className="text-gray-500 text-sm text-center mb-1">Un code à 4 chiffres a été envoyé</p>
              <p className="text-gray-800 text-sm text-center font-medium mb-8 bg-gray-50/50 inline-block mx-auto px-4 py-1.5 rounded-lg">{identifier}</p>
              <form onSubmit={(e) => { e.preventDefault(); verifyOtp() }} className="space-y-6">
                <div className="flex justify-center gap-3">
                  {code.map((d, i) => (
                    <input key={i} ref={el => inputsRef.current[i] = el} type="text" inputMode="numeric" value={d} onChange={e => handleCodeChange(i, e.target.value)} onKeyDown={e => handleCodeKey(i, e)} maxLength={1} className="w-12 h-14 text-center text-xl font-bold rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green focus:bg-white transition-all" />
                  ))}
                </div>
                {error && (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl px-4 py-3 animate-[fadeIn_0.3s_ease-out]">
                    <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
                    <p className="text-red-600 text-sm">{error}</p>
                  </div>
                )}
                <button type="submit" disabled={loading || code.some(c => !c)} className="btn bg-gradient-to-r from-brand-green to-emerald-500 hover:from-emerald-600 hover:to-brand-green text-white border-none w-full h-12 rounded-xl text-sm font-semibold disabled:opacity-50 shadow-md hover:shadow-lg transition-all">
                  {loading ? <LoaderCircle className="h-5 w-5 animate-spin mx-auto" /> : 'Vérifier le code'}
                </button>
              </form>
            </div>
          )}

          {step === 'profile' && (
            <div className="animate-[fadeIn_0.4s_ease-out]">
              <h1 className="text-2xl font-bold text-gray-900 text-center mb-1">Finalisez votre profil</h1>
              <p className="text-gray-500 text-sm text-center mb-8">Choisissez un mot de passe pour vous connecter plus tard.</p>
              <form onSubmit={handleProfile} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative group">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-brand-green transition-colors" />
                    <input type="text" value={prenom} onChange={e => setPrenom(e.target.value)} placeholder="Prénom" className="w-full h-12 pl-10 pr-4 rounded-xl border border-gray-200 bg-gray-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green focus:bg-white transition-all" required />
                  </div>
                  <div className="relative group">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-brand-green transition-colors" />
                    <input type="text" value={nom} onChange={e => setNom(e.target.value)} placeholder="Nom" className="w-full h-12 pl-10 pr-4 rounded-xl border border-gray-200 bg-gray-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green focus:bg-white transition-all" required />
                  </div>
                </div>
                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-brand-green transition-colors" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Adresse email" className="w-full h-12 pl-10 pr-4 rounded-xl border border-gray-200 bg-gray-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green focus:bg-white transition-all" required={!email} />
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-gray-500 font-medium">Vous êtes ?</p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'demandeur', icon: Home, label: 'Demandeur', desc: 'Je cherche un logement' },
                      { value: 'offreur', icon: Building, label: 'Propriétaire', desc: 'Je publie des annonces' },
                      { value: 'agence', icon: Building2, label: 'Agence', desc: 'Agence immobilière' },
                    ].map(({ value: v, icon: Icon, label, desc }) => (
                      <button key={v} type="button" onClick={() => setRole(v)} className={`flex flex-col items-center justify-center gap-1 h-16 px-2 rounded-xl border text-sm font-medium transition-all ${role === v ? 'border-brand-green bg-brand-green/5 text-brand-green shadow-sm' : 'border-gray-200 bg-gray-50/50 text-gray-600 hover:bg-gray-100 hover:border-gray-300'}`}>
                        <Icon className={`h-4 w-4 shrink-0 ${role === v ? 'text-brand-green' : ''}`} />
                        <span className="text-[11px] leading-tight text-center font-semibold">{label}</span>
                        <span className="text-[9px] leading-tight text-center opacity-60">{desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-brand-green transition-colors" />
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mot de passe (min. 6 caractères)" className="w-full h-12 pl-10 pr-4 rounded-xl border border-gray-200 bg-gray-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green focus:bg-white transition-all" required minLength={6} />
                </div>
                {error && (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl px-4 py-3 animate-[fadeIn_0.3s_ease-out]">
                    <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
                    <p className="text-red-600 text-sm">{error}</p>
                  </div>
                )}
                <button type="submit" disabled={loading || !nom || !prenom || !email || !password || !role} className="btn bg-gradient-to-r from-brand-green to-emerald-500 hover:from-emerald-600 hover:to-brand-green text-white border-none w-full h-12 rounded-xl text-sm font-semibold disabled:opacity-50 shadow-md hover:shadow-lg transition-all">
                  {loading ? <LoaderCircle className="h-5 w-5 animate-spin mx-auto" /> : 'Créer mon compte'}
                </button>
              </form>
              <p className="text-center text-sm text-gray-500 mt-6">
                Déjà un compte ?{' '}
                <Link to="/connexion" className="text-brand-green font-semibold hover:text-emerald-700 transition-colors inline-flex items-center gap-1">
                  Se connecter <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </section>
  )
}

export default Inscription
