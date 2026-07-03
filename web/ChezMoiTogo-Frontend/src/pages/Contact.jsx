import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mail, MapPin, Phone, MessageCircle, Clock, Send, Check } from 'lucide-react'
import { sendContactMessage } from '../api'

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [status, setStatus] = useState('idle')

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) return
    setStatus('loading')
    await sendContactMessage(form)
    setStatus('success')
    setTimeout(() => { setStatus('idle'); setForm({ name: '', email: '', subject: '', message: '' }) }, 3000)
  }

  return (
    <section className="min-h-screen bg-gray-50 pt-24 pb-16 px-4 sm:px-6 md:px-8">
      <div className="max-w-4xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm border border-gray-200 text-sm font-medium text-gray-600 hover:text-brand-green hover:border-brand-green/30 transition-all mb-8">
          <ArrowLeft className="h-4 w-4" /> Retour à l'accueil
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">Contact</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">Parlons de votre projet</h2>
            <p className="text-gray-500 mt-3 text-sm leading-relaxed">
              Une question, une suggestion ou besoin d'aide ? Notre équipe est là pour vous répondre.
            </p>

            <div className="space-y-5 mt-8">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-brand-green/10 flex items-center justify-center shrink-0">
                  <Mail className="h-5 w-5 text-brand-green" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Email</p>
                  <a href="mailto:phipsipy@gmail.com" className="text-sm text-gray-500 hover:text-brand-green transition-colors">phipsipy@gmail.com</a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-brand-green/10 flex items-center justify-center shrink-0">
                  <Phone className="h-5 w-5 text-brand-green" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Téléphone</p>
                  <a href="tel:+22890000000" className="text-sm text-gray-500 hover:text-brand-green transition-colors">+228 90 00 00 00</a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-brand-green/10 flex items-center justify-center shrink-0">
                  <MessageCircle className="h-5 w-5 text-brand-green" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">WhatsApp</p>
                  <a href="https://wa.me/22890000000" target="_blank" rel="noopener noreferrer" className="text-sm text-gray-500 hover:text-brand-green transition-colors">+228 90 00 00 00</a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-brand-green/10 flex items-center justify-center shrink-0">
                  <MapPin className="h-5 w-5 text-brand-green" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Adresse</p>
                  <p className="text-sm text-gray-500">Lomé, Togo</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-brand-green/10 flex items-center justify-center shrink-0">
                  <Clock className="h-5 w-5 text-brand-green" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Horaires</p>
                  <p className="text-sm text-gray-500">Lun - Ven : 8h00 - 18h00<br />Sam : 9h00 - 13h00</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8">
            {status === 'success' ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-brand-green/10 flex items-center justify-center">
                  <Check className="h-8 w-8 text-brand-green" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Message envoyé !</h3>
                <p className="text-sm text-gray-500 mt-2">Nous vous répondrons dans les plus brefs délais.</p>
              </div>
            ) : (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-6">Envoyez-nous un message</h3>
                <form className="space-y-4" onSubmit={handleSubmit}>
                  <div>
                    <label className="text-xs font-semibold text-gray-600 mb-1 block">Nom complet</label>
                    <input type="text" required value={form.name} onChange={e => update('name', e.target.value)} placeholder="Votre nom" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-600 mb-1 block">Email</label>
                    <input type="email" required value={form.email} onChange={e => update('email', e.target.value)} placeholder="votre@email.com" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-600 mb-1 block">Sujet</label>
                    <select value={form.subject} onChange={e => update('subject', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green">
                      <option value="">Sélectionnez un sujet</option>
                      <option value="info">Demande d'information</option>
                      <option value="support">Support technique</option>
                      <option value="partenariat">Partenariat</option>
                      <option value="reclamation">Réclamation</option>
                      <option value="autre">Autre</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-600 mb-1 block">Message</label>
                    <textarea rows={4} required value={form.message} onChange={e => update('message', e.target.value)} placeholder="Votre message..." className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green resize-none" />
                  </div>
                  <button type="submit" disabled={status === 'loading'} className="w-full bg-brand-green text-white py-3 rounded-xl font-semibold hover:bg-brand-green/90 transition-all disabled:opacity-60 border-none cursor-pointer flex items-center justify-center gap-2">
                    {status === 'loading' ? <span className="loading loading-spinner loading-sm" /> : <><Send className="h-4 w-4" /> Envoyer</>}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Contact
