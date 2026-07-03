import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import useAuth from '../hooks/useAuth'
import { getEcho } from '../utils/echo'
import {
  getUnreadConversationsCount,
  getNotifications,
  saveNotification,
  clearNotifications,
  markNotificationsRead,
  markNotificationRead,
  unreadCount,
  getStoredUnreadConversations,
  setStoredUnreadConversations,
  playMessageSound,
  requestNotificationPermission,
  sendDesktopNotification,
  subscribeToPush,
  unsubscribeFromPush,
} from '../utils/notifications'

const NotificationContext = createContext()

export const useNotifications = () => useContext(NotificationContext)

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated } = useAuth()
  const [notifications, setNotifications] = useState(getNotifications)
  const [notificationCount, setNotificationCount] = useState(unreadCount)
  const [unreadConversations, setUnreadConversations] = useState(getStoredUnreadConversations)
  const intervalRef = useRef(null)
  const echoRef = useRef(null)

  const refreshUnread = useCallback(async () => {
    if (!isAuthenticated) return
    const count = await getUnreadConversationsCount()
    setUnreadConversations(count)
    setStoredUnreadConversations(count)
  }, [isAuthenticated])

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([])
      setNotificationCount(0)
      setUnreadConversations(0)
      setStoredUnreadConversations(0)
      unsubscribeFromPush()
      return
    }

    refreshUnread()
    requestNotificationPermission()
    subscribeToPush()

    intervalRef.current = setInterval(refreshUnread, 15000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isAuthenticated, refreshUnread])

  useEffect(() => {
    if (!isAuthenticated) return

    const echo = getEcho()
    if (!echo) return
    echoRef.current = echo

    const userId = JSON.parse(localStorage.getItem('user') || '{}')?.id
    if (!userId) return

    const channel = echo.private(`App.Models.User.${userId}`)

    channel.listen('.message.received', (e) => {
      const notif = {
        id: Date.now(),
        type: 'message',
        title: 'Nouveau message',
        body: e.message?.contenu || e.message?.body || 'Vous avez reçu un message',
        conversation_id: e.conversation_id || e.message?.conversation_id,
        listing_id: e.listing_id,
        read: false,
        created_at: new Date().toISOString(),
      }
      queueMicrotask(() => {
        saveNotification(notif)
        setNotifications(getNotifications())
        setNotificationCount(unreadCount())
        refreshUnread()
        playMessageSound()
        const senderName = e.message?.sender?.name || e.sender_name || 'Quelqu\'un'
        sendDesktopNotification(senderName, notif.body, '/compte?tab=chat')
      })
    })

    channel.listen('.notification.new', (e) => {
      const notif = {
        id: Date.now() + 1,
        type: e.type || 'system',
        title: e.title || 'Notification',
        body: e.body || '',
        read: false,
        created_at: new Date().toISOString(),
      }
      queueMicrotask(() => {
        saveNotification(notif)
        setNotifications(getNotifications())
        setNotificationCount(unreadCount())
      })
    })

    return () => {
      echo.leave(`App.Models.User.${userId}`)
    }
  }, [isAuthenticated, refreshUnread])

  const markAllRead = useCallback(() => {
    markNotificationsRead()
    setNotifications(getNotifications())
    setNotificationCount(0)
  }, [])

  const clearAll = useCallback(() => {
    clearNotifications()
    setNotifications([])
    setNotificationCount(0)
  }, [])

  const markOneRead = useCallback((id) => {
    markNotificationRead(id)
    setNotifications(getNotifications())
    setNotificationCount(unreadCount())
  }, [])

  const addNotification = useCallback((notif) => {
    saveNotification(notif)
    setNotifications(getNotifications())
    setNotificationCount(unreadCount())
  }, [])

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        notificationCount,
        unreadConversations,
        totalUnread: notificationCount + unreadConversations,
        markAllRead,
        markOneRead,
        clearAll,
        addNotification,
        refreshUnread,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}
