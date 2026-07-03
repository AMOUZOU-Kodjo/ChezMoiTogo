import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Bell, MessageSquare, CheckCheck, Trash2, ChevronLeft, ArrowLeft } from 'lucide-react'
import { getNotifications, clearNotifications, markNotificationRead } from '../utils/notifications'
import { useNotifications } from '../contexts/NotificationContext'

const formatTime = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  const now = new Date()
  const diff = now - d
  if (diff < 60000) return "à l'instant"
  if (diff < 3600000) return `il y a ${Math.floor(diff / 60000)} min`
  if (diff < 86400000) return `il y a ${Math.floor(diff / 3600000)}h`
  if (diff < 604800000) return `il y a ${Math.floor(diff / 86400000)}j`
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

const Notifications = () => {
  const { refreshUnread } = useNotifications()
  const [notifs, setNotifs] = useState([])

  const load = () => setNotifs(getNotifications())

  useEffect(() => { load() }, [])

  const handleMarkRead = (id) => {
    markNotificationRead(id)
    load()
    refreshUnread()
  }

  const handleClearAll = () => {
    clearNotifications()
    setNotifs([])
    refreshUnread()
  }

  const icon = (type) => {
    if (type === 'message') return <MessageSquare className="h-4 w-4 text-blue-500" />
    return <Bell className="h-4 w-4 text-amber-500" />
  }

  const iconBg = (type) => type === 'message' ? 'bg-blue-50' : 'bg-amber-50'

  const linkTo = (n) => {
    if (n.type === 'message') return '/compte?tab=chat'
    return '/'
  }

  return (
    <div className="min-h-screen bg-[#F4F6F5] font-['Inter',sans-serif] pt-20 pb-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link to="/compte" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-brand-green no-underline mb-2">
              <ArrowLeft className="h-4 w-4" /> Retour au compte
            </Link>
            <h1 className="text-2xl font-extrabold text-gray-900">Notifications</h1>
            <p className="text-sm text-gray-500">{notifs.filter(n => !n.read).length} non lue{notifs.filter(n => !n.read).length > 1 ? 's' : ''}</p>
          </div>
          {notifs.length > 0 && (
            <button onClick={handleClearAll}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-50 text-red-600 text-sm font-semibold border-none cursor-pointer hover:bg-red-100 transition-colors">
              <Trash2 className="h-4 w-4" /> Tout effacer
            </button>
          )}
        </div>

        {notifs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Bell className="h-8 w-8 text-gray-300" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Aucune notification</h3>
            <p className="text-sm text-gray-500">Vous serez notifié ici lorsque vous recevrez un message ou une alerte.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {notifs.map((n, i) => (
              <div
                key={n.id || i}
                className={`bg-white rounded-xl border border-gray-100 p-4 shadow-sm transition-all ${!n.read ? 'ring-2 ring-brand-green/10 border-brand-green/20' : ''}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl ${iconBg(n.type)} flex items-center justify-center shrink-0`}>
                    {icon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className={`text-sm ${!n.read ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>{n.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.body}</p>
                      </div>
                      {!n.read && (
                        <button onClick={() => handleMarkRead(n.id)}
                          className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-transparent text-gray-400 border-none cursor-pointer hover:bg-brand-green/10 hover:text-brand-green transition-colors"
                          title="Marquer comme lu"
                        >
                          <CheckCheck className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2.5">
                      <span className="text-[10px] text-gray-400">{formatTime(n.created_at)}</span>
                      <Link to={linkTo(n)}
                        className="text-[11px] font-semibold text-brand-green no-underline hover:underline"
                      >
                        Voir les détails →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Notifications
