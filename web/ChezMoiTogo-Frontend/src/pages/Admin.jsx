import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Users, Home, Clock, CheckCircle, XCircle, AlertTriangle, Shield, RefreshCw, AlertCircle } from 'lucide-react'
import { getListingPhoto, getModerationQueue, approveListing, rejectListing } from '../api'

const timeSince = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  return `${days}j`
}

const Admin = () => {
  const [stats, setStats] = useState({})
  const [queue, setQueue] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(null)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setStats({})
      const q = await getModerationQueue()
      setQueue(Array.isArray(q) ? q : [])
    } catch {
      setError('Impossible de charger les données.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleApprove = async (id) => {
    setActionLoading(id)
    try {
      await approveListing(id)
      setQueue(prev => prev.filter(item => item.id !== id))
    } catch {
      // silencieux
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = async (id) => {
    setActionLoading(id)
    try {
      await rejectListing(id)
      setQueue(prev => prev.filter(item => item.id !== id))
    } catch {
      // silencieux
    } finally {
      setActionLoading(null)
    }
  }

  const statCards = [
    { label: 'Offreurs actifs', value: stats.active_offerers ?? '—', icon: Users, color: 'text-blue-600 bg-blue-50' },
    { label: 'Annonces publiées', value: stats.published_listings ?? '—', icon: Home, color: 'text-brand-green bg-brand-green/10' },
    { label: 'Abonnements à échéance', value: stats.expiring_subscriptions ?? '—', icon: Clock, color: 'text-orange-600 bg-orange-50' },
  ]

  return (
    <section className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 md:px-8">
      <div className="max-w-5xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-1.5 text-2xl font-black no-underline mb-8">
          <span className="w-9 h-9 bg-[#068374] text-white rounded-lg flex items-center justify-center text-xl font-bold">C</span>
          <span><span className="text-[#068374]">ChezMoi</span><span className="text-[#d55924]">Togo</span></span>
        </Link>

        <div className="flex items-center gap-2 mb-6">
          <Shield className="h-5 w-5 text-gray-700" />
          <h2 className="text-2xl font-bold text-gray-900">Administration</h2>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {statCards.map(card => {
            const Icon = card.icon
            return (
              <div key={card.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                <p className="text-sm text-gray-500">{card.label}</p>
              </div>
            )
          })}
        </div>

        {/* Moderation queue */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-gray-900">File de modération</h3>
            {queue.length > 0 && (
              <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full">
                {queue.length} en attente
              </span>
            )}
          </div>

          {loading ? (
            <div className="p-8 text-center">
              <RefreshCw className="h-5 w-5 text-gray-300 mx-auto mb-2 animate-spin" />
              <p className="text-sm text-gray-500">Chargement...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <AlertCircle className="h-8 w-8 text-red-300 mx-auto mb-2" />
              <p className="text-sm text-red-500 mb-3">{error}</p>
              <button onClick={load} className="btn bg-brand-green text-white border-none btn-sm">Réessayer</button>
            </div>
          ) : queue.length === 0 ? (
            <div className="p-8 text-center">
              <CheckCircle className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">Aucune annonce en attente de modération.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {queue.map(item => {
                const isDuplicate = item.duplicate_warning || (item.duplicates && item.duplicates.length > 0)
                return (
                  <div key={item.id} className={`p-4 ${isDuplicate ? 'border-l-4 border-orange-400 bg-orange-50/30' : ''}`}>
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                        {(item.photo || item.photos?.[0]) ? (
                          <img src={getListingPhoto(item)} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">Aucune</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium text-gray-900 truncate">{item.title || item.titre || 'Sans titre'}</p>
                              {isDuplicate && (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full shrink-0">
                                  <AlertTriangle className="h-3 w-3" /> Doublon
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {item.user?.name || item.user_name || 'Anonyme'} · {timeSince(item.created_at)}
                            </p>
                            {isDuplicate && (
                              <p className="text-xs text-orange-600 mt-1">
                                {typeof item.duplicate_warning === 'string'
                                  ? item.duplicate_warning
                                  : `Annonce similaire détectée (${item.duplicates?.length || 1} correspondance${item.duplicates?.length > 1 ? 's' : ''})`}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                            <button
                              onClick={() => handleApprove(item.id)}
                              disabled={actionLoading === item.id}
                              className="btn btn-sm bg-brand-green hover:bg-[#03544b] text-white border-none gap-1"
                            >
                              {actionLoading === item.id ? <RefreshCw className="h-3 w-3 animate-spin" /> : <CheckCircle className="h-3.5 w-3.5" />}
                              Approuver
                            </button>
                            <button
                              onClick={() => handleReject(item.id)}
                              disabled={actionLoading === item.id}
                              className="btn btn-sm bg-red-50 hover:bg-red-100 text-red-600 border-none gap-1"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Rejeter
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default Admin