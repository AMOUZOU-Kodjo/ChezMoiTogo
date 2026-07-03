import { Link } from 'react-router-dom'
import { Bell, MessageSquare, ChevronRight, ChevronLeft } from 'lucide-react'

const NotificationDropdown = ({ dropdownRef, notifications, totalUnread, unreadConversations, recentNotifications, markAllRead, formatTime, setBellOpen }) => {
  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 top-full mt-3 w-[380px] bg-white rounded-2xl shadow-2xl border border-gray-100/80 overflow-hidden bell-dropdown-enter z-50 glass-effect"
    >
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100/80 bg-gradient-to-r from-[#068374]/5 to-transparent">
        <span className="text-sm font-bold text-gray-900 flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#068374]" strokeWidth={1.5} />
          Notifications
          {recentNotifications.length > 0 && (
            <span className="text-[10px] font-normal text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
              {recentNotifications.length}
            </span>
          )}
        </span>
        <div className="flex gap-2">
          {recentNotifications.length > 0 && (
            <button
              className="text-[11px] font-medium text-[#068374] bg-transparent border-none cursor-pointer hover:text-[#056654] transition-colors px-2 py-1 rounded-lg hover:bg-[#068374]/5"
              onClick={() => { markAllRead(); setBellOpen(false) }}
            >
              Tout marquer lu
            </button>
          )}
        </div>
      </div>

      <div className="max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
        {recentNotifications.length === 0 && unreadConversations === 0 ? (
          <div className="py-12 text-center text-gray-400">
            <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-3">
              <Bell className="h-8 w-8 text-gray-300" strokeWidth={1.5} />
            </div>
            <p className="text-sm font-medium text-gray-500">Aucune notification</p>
            <p className="text-xs text-gray-400 mt-1">Vous serez notifié des nouvelles activités</p>
          </div>
        ) : (
          <>
            {unreadConversations > 0 && (
              <Link
                to="/compte?tab=chat"
                className="flex items-center gap-3 px-5 py-3.5 hover:bg-[#068374]/5 transition-all duration-200 no-underline border-b border-gray-50 group"
                onClick={() => setBellOpen(false)}
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                  <MessageSquare className="h-5 w-5 text-blue-500" strokeWidth={1.5} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900">{unreadConversations} conversation{unreadConversations > 1 ? 's' : ''} non lue{unreadConversations > 1 ? 's' : ''}</p>
                  <p className="text-xs text-gray-500">Vous avez des messages en attente</p>
                </div>
                <ChevronLeft className="h-4 w-4 text-gray-300 rotate-180 shrink-0 group-hover:text-[#068374] transition-colors duration-200" strokeWidth={1.5} />
              </Link>
            )}
            {recentNotifications.map((n, i) => (
              <div
                key={n.id || i}
                className={`flex items-start gap-3 px-5 py-3.5 transition-all duration-200 cursor-pointer ${
                  !n.read ? 'bg-[#068374]/5 border-l-4 border-[#068374]' : 'hover:bg-gray-50/80'
                }`}
                onClick={() => {
                  if (n.conversation_id) { window.location.href = '/compte?tab=chat' }
                  setBellOpen(false)
                }}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 ${
                  n.type === 'message' ? 'bg-blue-50' : 'bg-amber-50'
                }`}>
                  {n.type === 'message'
                    ? <MessageSquare className="h-5 w-5 text-blue-500" strokeWidth={1.5} />
                    : <Bell className="h-5 w-5 text-amber-500" strokeWidth={1.5} />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{n.title}</p>
                  <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">{n.body}</p>
                  <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-gray-300" />
                    {formatTime(n.created_at)}
                  </p>
                </div>
                {!n.read && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#068374] shrink-0 mt-1.5 ring-2 ring-[#068374]/20 ring-pulse" />
                )}
              </div>
            ))}
          </>
        )}
      </div>

      <Link
        to="/notifications"
        className="block text-center text-xs font-semibold text-[#068374] py-3.5 border-t border-gray-100/80 no-underline hover:bg-[#068374]/5 transition-all duration-200 group"
        onClick={() => setBellOpen(false)}
      >
        Voir toutes les notifications
        <ChevronRight className="inline-block h-3 w-3 ml-1 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
      </Link>
    </div>
  )
}

export default NotificationDropdown
