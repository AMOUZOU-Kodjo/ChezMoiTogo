import { useEffect, useRef, useCallback } from 'react'
import { getEcho, disconnectEcho } from '../utils/echo'

export const useRealtimeMessage = (conversationId, onNewMessage) => {
  const pollRef = useRef(null)
  const echoRef = useRef(null)

  useEffect(() => {
    if (!conversationId) return

    const echo = getEcho()

    if (echo) {
      const channel = echo.private(`conversation.${conversationId}`)
      channel.listen('.message.created', (e) => {
        if (e.message) onNewMessage(e.message)
      })
      echoRef.current = channel
    }

    return () => {
      if (echoRef.current) {
        try { echoRef.current.stopListening('.message.created') } catch {}
      }
    }
  }, [conversationId, onNewMessage])

  return {
    startPolling: (interval = 5000) => {
      stopPolling()
      pollRef.current = setInterval(onNewMessage, interval)
    },
    stopPolling: () => {
      if (pollRef.current) {
        clearInterval(pollRef.current)
        pollRef.current = null
      }
    },
  }
}

export const useRealtimeNotification = (userId, onNotification) => {
  const echoRef = useRef(null)

  useEffect(() => {
    if (!userId) return

    const echo = getEcho()
    if (!echo) return

    const channel = echo.private(`user.${userId}`)
    channel.listen('.notification.sent', (e) => {
      if (e.notification) onNotification(e.notification)
    })
    echoRef.current = channel

    return () => {
      if (echoRef.current) {
        try { echoRef.current.stopListening('.notification.sent') } catch {}
      }
    }
  }, [userId, onNotification])
}

export const useUnreadCount = (conversations) => {
  return useCallback(() => {
    if (!conversations?.length) return 0
    const token = localStorage.getItem('token')
    if (!token) return 0
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      const currentUserId = payload.sub || payload.id
      return conversations.filter(c => {
        const pivot = c.pivot || c.conversation_user || {}
        return pivot.user_id !== currentUserId && (!pivot.last_read_at || new Date(c.updated_at) > new Date(pivot.last_read_at))
      }).length
    } catch { return 0 }
  }, [conversations])
}

export default useRealtimeMessage
