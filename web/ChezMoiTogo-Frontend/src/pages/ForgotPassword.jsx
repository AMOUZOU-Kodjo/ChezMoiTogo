import { useState, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Phone, Mail, ArrowLeft, Check, LoaderCircle } from 'lucide-react'
import { API_BASE } from '../api'
import logoSrc from '../assets/ChezMoiTogo.jpeg'

const ForgotPassword = () => {
  const navigate = useNavigate()
  const [channel, setChannel] = useState('whatsapp')
  const [identifier, setIdentifier] = useState('')
  const [step, setStep] = useState('channel')
  const [code, setCode] = useState(Array(4).fill(''))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputsRef = useRef([])
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState('')

  const sendResetOtp = async () => {
    setError('')
    setLoading(true)
    try {
      const params = new URLSearchParams({ identifier, channel })
      const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Erreur')
      setStep('otp')
      setTimeout(() => inputsRef.current[0]?.focus(), 100)
    } catch (err) {
      setError(err.message)
    } finally { setLoading(false) }
  }

  const verifyResetOtp = async () => {
    setError('')
    setLoading(true)
    try {
      const params = new URLSearchParams({ identifier, channel, code: code.join('') })
      const res = await fetch(`${API_BASE}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Code invalide')
      setToken(data.token || data.reset_token || '')
      setEmail(identifier.includes('@') ? identifier : '')
      setStep('reset')
    } catch (err) {
      setError(err.message)
    } finally { setLoading(false) }
  }

  const resetPassword = async (e) => {
    e.preventDefault()
    if (!email || !password || password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères')
      return
    }
    if (!token) { setError('Token de réinitialisation manquant'); return }
    setError('')
    setLoading(true)
    try {
      const params = new URLSearchParams({ token, email, password, password_confirmation: password })
      const res = await fetch(`${API_BASE}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Erreur')
      setStep('success')
      setTimeout(() => navigate('/connexion'), 2000)
    } catch (err) {
      setError(err.message)
    } finally { setLoading(false) }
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
    if (e.key === 'Enter' && code.every(c => c)) verifyResetOtp()
  }

  return (
    <section className="min-h-screen bg-white flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full p-7 bg-white shadow-2xl rounded-2xl">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-2xl font-black no-underline">
            <img src={logoSrc} alt="ChezMoiTogo" className="h-9 w-9 rounded-lg object-cover" />
            <span className="text-lg text-[#068374] sm:text-xl font-bold whitespace-nowrap">
              Chez<span className="text-brand-orange">Moi</span>Togo
            </span>
          </Link>
        </div>

        {step === 'channel' && (
          <>
            <h1 className="text-2xl font-bold text-gray-900 text-center mb-2">Mot de passe oublié</h1>
            <p className="text-gray-500 text-sm text-center mb-8">Recevez un code pour réinitialiser votre mot de passe.</p>
            <form onSubmit={(e) => { e.preventDefault(); if (!identifier) return; sendResetOtp() }} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => { setChannel('whatsapp'); setIdentifier('') }} className={`flex flex-col items-center justify-center gap-2 h-20 rounded-xl border text-sm font-medium transition-colors ${channel === 'whatsapp' ? 'border-brand-green bg-brand-green/5 text-brand-green' : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'}`}>
                  <Phone className="h-5 w-5" /> WhatsApp
                </button>
                <button type="button" onClick={() => { setChannel('email'); setIdentifier('') }} className={`flex flex-col items-center justify-center gap-2 h-20 rounded-xl border text-sm font-medium transition-colors ${channel === 'email' ? 'border-brand-green bg-brand-green/5 text-brand-green' : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'}`}>
                  <Mail className="h-5 w-5" /> Email
                </button>
              </div>
              <div className="relative">
                {channel === 'whatsapp' ? <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" /> : <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />}
                <input type={channel === 'email' ? 'email' : 'tel'} value={identifier} onChange={e => setIdentifier(channel === 'whatsapp' ? e.target.value.replace(/\D/g, '').slice(0, 12) : e.target.value)} placeholder={channel === 'whatsapp' ? 'Numéro de téléphone' : 'Adresse email'} className="w-full h-12 pl-10 pr-4 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent" required />
              </div>
              {error && <p className="text-red-500 text-sm text-center">{error}</p>}
              <button type="submit" disabled={loading || !identifier} className="btn bg-brand-green hover:bg-[#03544b] text-white border-none w-full h-12 rounded-xl text-sm font-semibold disabled:opacity-50">
                {loading ? <LoaderCircle className="h-4 w-4 animate-spin mx-auto" /> : 'Envoyer le code'}
              </button>
            </form>
            <p className="text-center text-sm text-gray-500 mt-6">
              <Link to="/connexion" className="text-brand-green font-semibold hover:underline">Retour à la connexion</Link>
            </p>
          </>
        )}

        {step === 'otp' && (
          <>
            <button onClick={() => setStep('channel')} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6">
              <ArrowLeft className="h-4 w-4" /> Modifier
            </button>
            <h1 className="text-2xl font-bold text-gray-900 text-center mb-2">Code de vérification</h1>
            <p className="text-gray-500 text-sm text-center mb-2">Un code à 4 chiffres a été envoyé</p>
            <p className="text-gray-800 text-sm text-center font-medium mb-8">{identifier}</p>
            <form onSubmit={(e) => { e.preventDefault(); verifyResetOtp() }} className="space-y-6">
              <div className="flex justify-center gap-2">
                {code.map((d, i) => (
                  <input key={i} ref={el => inputsRef.current[i] = el} type="text" inputMode="numeric" value={d} onChange={e => handleCodeChange(i, e.target.value)} onKeyDown={e => handleCodeKey(i, e)} maxLength={1} className="w-10 h-12 text-center text-lg font-bold rounded-lg border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent" />
                ))}
              </div>
              {error && <p className="text-red-500 text-sm text-center">{error}</p>}
              <button type="submit" disabled={loading || code.some(c => !c)} className="btn bg-brand-green hover:bg-[#03544b] text-white border-none w-full h-12 rounded-xl text-sm font-semibold disabled:opacity-50">
                {loading ? <LoaderCircle className="h-4 w-4 animate-spin mx-auto" /> : 'Vérifier le code'}
              </button>
            </form>
          </>
        )}

        {step === 'reset' && (
          <>
            <button onClick={() => setStep('otp')} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6">
              <ArrowLeft className="h-4 w-4" /> Modifier
            </button>
            <h1 className="text-2xl font-bold text-gray-900 text-center mb-2">Nouveau mot de passe</h1>
            <p className="text-gray-500 text-sm text-center mb-8">Choisissez un nouveau mot de passe pour votre compte.</p>
            <form onSubmit={resetPassword} className="space-y-4">
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Adresse email" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent" required disabled={!!email} />
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Nouveau mot de passe (min. 6 car.)" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent" required minLength={6} />
              {error && <p className="text-red-500 text-sm text-center">{error}</p>}
              <button type="submit" disabled={loading || !email || !password} className="btn bg-brand-green hover:bg-[#03544b] text-white border-none w-full h-12 rounded-xl text-sm font-semibold disabled:opacity-50">
                {loading ? <LoaderCircle className="h-4 w-4 animate-spin mx-auto" /> : 'Réinitialiser le mot de passe'}
              </button>
            </form>
          </>
        )}

        {step === 'success' && (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-brand-green/10 flex items-center justify-center mx-auto mb-4">
              <Check className="h-8 w-8 text-brand-green" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">Mot de passe réinitialisé !</h2>
            <p className="text-sm text-gray-500">Redirection vers la connexion...</p>
          </div>
        )}
      </div>
    </section>
  )
}

export default ForgotPassword
