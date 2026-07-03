import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Upload, ChevronLeft, Check, MapPin, RefreshCw, LoaderCircle, CheckCircle2, AlertCircle } from 'lucide-react'
import { createListing, getPropertyTypes, getNeighborhoods } from '../api'

const contractTypes = [
  { label: 'Location mensuelle', value: 'location', deposit: false },
  { label: 'Vente', value: 'vente', deposit: false },
  { label: 'Caution requise', value: 'location_caution', deposit: true },
]
const amenities = [
  { key: 'cash_power_personnel', label: 'Cash Power Personnel' },
  { key: 'cash_power_commun', label: 'Cash Power Commun' },
  { key: 'eau_tde', label: 'Eau TDE' },
  { key: 'eau_forage', label: 'Eau Forage' },
  { key: 'parking', label: 'Parking' },
  { key: 'acces_facile', label: 'Accès facile' },
]

const DepotAnnonce = () => {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [photos, setPhotos] = useState([])
  const [photoFiles, setPhotoFiles] = useState([])
  const [location, setLocation] = useState({ lat: null, lng: null, loading: false })
  const [submitting, setSubmitting] = useState(false)
  const [submitResult, setSubmitResult] = useState(null)
  const [form, setForm] = useState({
    property_type: '',
    description: '',
    contract_type: 'location',
    deposit_required: false,
    price: '',
    amenities: [],
    superficie: '',
    nb_pieces: '',
    neighborhood: '',
  })
  const [propTypes, setPropTypes] = useState([])
  const [neighborhoods, setNeighborhoods] = useState([])

  useEffect(() => {
    getPropertyTypes().then(setPropTypes).catch(() => {})
    getNeighborhoods().then(setNeighborhoods).catch(() => {})
    detectLocation()
  }, [])

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const toggleAmenity = (key) => {
    setForm(prev => ({
      ...prev,
      amenities: prev.amenities.includes(key) ? prev.amenities.filter(a => a !== key) : [...prev.amenities, key]
    }))
  }

  const handlePhotoAdd = (e) => {
    const files = Array.from(e.target.files || [])
    const newPhotos = files.map(f => URL.createObjectURL(f))
    setPhotos(prev => [...prev, ...newPhotos].slice(0, 10))
    setPhotoFiles(prev => [...prev, ...files].slice(0, 10))
  }

  const removePhoto = (idx) => {
    setPhotos(prev => prev.filter((_, i) => i !== idx))
    setPhotoFiles(prev => prev.filter((_, i) => i !== idx))
  }

  const detectLocation = () => {
    if (!navigator.geolocation) return
    setLocation(prev => ({ ...prev, loading: true }))
    navigator.geolocation.getCurrentPosition(
      pos => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, loading: false }),
      () => setLocation(prev => ({ ...prev, loading: false })),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const submitListing = async (status = 'published') => {
    setSubmitting(true)
    setSubmitResult(null)
    try {
      const pt = propTypes.find(p => p.nom === form.property_type)
      const nb = neighborhoods.find(n => n.nom === form.neighborhood)
      if (!pt || !nb) {
        setSubmitResult({ success: false, message: 'Type de bien ou quartier invalide.' })
        setSubmitting(false)
        return
      }

      const fd = new FormData()
      fd.append('property_type_id', pt.id)
      fd.append('prix', form.price)
      fd.append('surface_m2', form.superficie)
      fd.append('nombre_de_chambres', form.nb_pieces)
      fd.append('neighborhood_id', nb.id)
      fd.append('contract_type', form.contract_type === 'location_caution' ? 'location' : form.contract_type)
      fd.append('deposit_required', form.deposit_required ? '1' : '0')
      fd.append('description', form.description)
      photoFiles.forEach(f => fd.append('photos[]', f))

      const result = await createListing(fd)
      if (result?.id || result?.data?.id) {
        setSubmitResult({ success: true, message: status === 'draft' ? 'Brouillon enregistré !' : 'Annonce soumise avec succès !' })
        setTimeout(() => navigate('/compte?tab=annonces'), 1500)
      } else {
        const msg = result?.message || result?.error || ''
        const detail = result?.errors ? Object.values(result.errors).flat().join(', ') : ''
        setSubmitResult({ success: false, message: detail || msg || 'Erreur lors de la soumission' })
      }
    } catch {
      setSubmitResult({ success: false, message: 'Erreur réseau' })
    } finally {
      setSubmitting(false)
    }
  }

  const canGoStep2 = form.property_type && form.contract_type && form.price
  const canSubmit = canGoStep2 && form.superficie && form.nb_pieces && form.neighborhood

  return (
    <section className="min-h-screen bg-gray-50 py-20 px-4 sm:px-6 md:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            <span className="text-sm font-medium text-gray-500">Étape {step} sur 2 — {step === 1 ? 'Informations' : 'Détails'}</span>
            <span className="text-xs text-gray-400">{step === 1 ? '50' : '100'}%</span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className={`h-full bg-brand-green rounded-full transition-all duration-500 ${step === 1 ? 'w-1/2' : 'w-full'}`} />
          </div>
        </div>

        {step === 1 && (
          <div className="bg-white rounded-2xl p-6 sm:p-7 md:p-8 shadow-sm border border-gray-100 space-y-6">
            <div>
              <h3 className="font-bold text-gray-900 mb-3">Photos du bien</h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {photos.map((p, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 group">
                    <img src={p} alt="" className="w-full h-full object-cover" />
                    {i === 0 && <span className="absolute top-1 left-1 bg-brand-green text-white text-[8px] font-bold px-1.5 py-0.5 rounded">Principale</span>}
                    <button onClick={() => removePhoto(i)} className="absolute top-1 right-1 w-5 h-5 bg-black/50 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity">×</button>
                  </div>
                ))}
                {photos.length < 10 && (
                  <label className="aspect-square rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-brand-green transition-colors bg-gray-50">
                    <Upload className="h-5 w-5 text-gray-400 mb-1" />
                    <span className="text-[10px] text-gray-500 font-medium">Ajouter</span>
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handlePhotoAdd} />
                  </label>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-2">{photos.length}/10 photos</p>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 mb-3">Type de bien</h3>
              <div className="flex flex-wrap gap-2">
                {propTypes.map(t => (
                  <button key={t.id} onClick={() => update('property_type', t.nom)} className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${form.property_type === t.nom ? 'bg-brand-green text-white border-brand-green' : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-300'}`}>{t.nom}</button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-gray-900">Description</h3>
                <span className="text-xs text-gray-400">{form.description.length}/500</span>
              </div>
              <textarea value={form.description} onChange={e => update('description', e.target.value.slice(0, 500))} rows={4} placeholder="Décrivez le bien : superficie, état général, accès, voisinage..." className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent resize-none" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-bold text-gray-900 mb-3">Type de contrat</h3>
                <select value={form.contract_type} onChange={e => {
                  const ct = contractTypes.find(t => t.value === e.target.value)
                  update('contract_type', e.target.value)
                  if (ct) update('deposit_required', ct.deposit)
                }} className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent">
                  <option value="location">Location mensuelle</option>
                  <option value="vente">Vente</option>
                  <option value="location_caution">Caution requise</option>
                </select>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-3">Prix (FCFA)</h3>
                <input type="number" value={form.price} onChange={e => update('price', e.target.value)} placeholder="150 000" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent" />
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 mb-3">Commodités</h3>
              <div className="flex flex-wrap gap-2">
                {amenities.map(a => (
                  <button key={a.key} onClick={() => toggleAmenity(a.key)} className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${form.amenities.includes(a.key) ? 'bg-brand-green text-white border-brand-green' : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-300'}`}>
                    {form.amenities.includes(a.key) && <Check className="h-3.5 w-3.5 inline mr-1" />}{a.label}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={() => setStep(2)} disabled={!canGoStep2} className="w-full h-12 bg-brand-green hover:bg-[#03544b] text-white rounded-xl font-semibold disabled:opacity-50">Continuer</button>
          </div>
        )}

        {step === 2 && (
          <div className="bg-white rounded-2xl p-6 sm:p-7 md:p-8 shadow-sm border border-gray-100 space-y-6">
            <button onClick={() => setStep(1)} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"><ChevronLeft className="h-4 w-4" /> Retour</button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-bold text-gray-900 mb-3">Surface (m²)</h3>
                <input type="number" value={form.superficie} onChange={e => update('superficie', e.target.value)} placeholder="120" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-3">Nombre de pièces</h3>
                <input type="number" value={form.nb_pieces} onChange={e => update('nb_pieces', e.target.value)} placeholder="3" className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent" />
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 mb-3">Quartier</h3>
              <div className="flex flex-wrap gap-2">
                {neighborhoods.map(n => (
                  <button key={n.id} onClick={() => update('neighborhood', n.nom)} className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${form.neighborhood === n.nom ? 'bg-brand-green text-white border-brand-green' : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-300'}`}>{n.nom}</button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 mb-3">Localisation</h3>
              <div className="rounded-xl bg-gray-100 h-48 flex items-center justify-center border border-dashed border-gray-300 relative">
                <div className="text-center">
                  {location.loading ? (
                    <div className="flex flex-col items-center gap-2">
                      <RefreshCw className="h-6 w-6 text-brand-green animate-spin" />
                      <p className="text-sm text-gray-500">Détection en cours...</p>
                    </div>
                  ) : location.lat && location.lng ? (
                    <div className="flex flex-col items-center gap-2">
                      <MapPin className="h-8 w-8 text-brand-green" />
                      <p className="text-sm font-medium text-gray-700">Position détectée</p>
                      <p className="text-xs text-gray-400 font-mono">{location.lat.toFixed(4)}, {location.lng.toFixed(4)}</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <MapPin className="h-6 w-6 text-gray-400" />
                      <p className="text-sm text-gray-500 font-medium">Position non détectée</p>
                      <p className="text-xs text-gray-400 mt-1">Cliquez ci-dessous pour localiser</p>
                    </div>
                  )}
                </div>
              </div>
              <button onClick={detectLocation} className="mt-2 flex items-center gap-1.5 text-sm text-brand-green hover:text-[#03544b] font-medium">
                <RefreshCw className="h-3.5 w-3.5" /> Recalibrer la position
              </button>
            </div>

            {submitResult && (
              <div className={`rounded-xl p-4 text-sm flex items-center gap-2 ${submitResult.success ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                {submitResult.success ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
                {submitResult.message}
              </div>
            )}

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-700">
              Votre annonce sera modérée avant publication. Le délai est généralement de 24h.
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={() => submitListing('published')} disabled={!canSubmit || submitting} className="flex-1 h-12 bg-brand-green hover:bg-[#03544b] text-white rounded-xl font-semibold disabled:opacity-50 flex items-center justify-center gap-2">
                {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                Soumettre l'annonce
              </button>
              <button onClick={() => submitListing('draft')} disabled={submitting} className="flex-1 h-12 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl font-semibold">Enregistrer comme brouillon</button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default DepotAnnonce
