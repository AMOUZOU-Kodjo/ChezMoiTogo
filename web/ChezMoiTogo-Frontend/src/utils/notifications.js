import { getConversations, registerPushToken, unregisterPushToken } from '../api'

const STORAGE_KEY = 'cmt_notifications'

export const getUnreadConversationsCount = async () => {
  try {
    const conversations = await getConversations()
    if (!Array.isArray(conversations)) return 0
    return conversations.filter(c => {
      const lastMsg = c.last_message || c.messages?.[c.messages.length - 1]
      return lastMsg && lastMsg.user_id !== c.user_id && !c.read_at && !lastMsg.read_at
    }).length
  } catch {
    return 0
  }
}

export const getNotifications = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

export const saveNotification = (notif) => {
  const list = getNotifications()
  list.unshift({ ...notif, created_at: notif.created_at || new Date().toISOString() })
  if (list.length > 50) list.length = 50
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

export const clearNotifications = () => {
  localStorage.removeItem(STORAGE_KEY)
}

export const markNotificationsRead = () => {
  const list = getNotifications().map(n => ({ ...n, read: true }))
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

export const unreadCount = () => {
  return getNotifications().filter(n => !n.read).length
}

export const getStoredUnreadConversations = () => {
  try {
    return parseInt(localStorage.getItem('cmt_unread_convs') || '0')
  } catch {
    return 0
  }
}

export const setStoredUnreadConversations = (count) => {
  localStorage.setItem('cmt_unread_convs', String(count))
}

export const markNotificationRead = (id) => {
  const list = getNotifications().map(n => n.id === id ? { ...n, read: true } : n)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

export const playMessageSound = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'sine'
    osc.frequency.setValueAtTime(880, ctx.currentTime)
    osc.frequency.setValueAtTime(1100, ctx.currentTime + 0.08)
    osc.frequency.setValueAtTime(1320, ctx.currentTime + 0.16)
    gain.gain.setValueAtTime(0.2, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.35)
  } catch {}
}

export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission === 'denied') return false
  const result = await Notification.requestPermission()
  return result === 'granted'
}

export const sendDesktopNotification = (title, body, onClickUrl) => {
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  const notif = new Notification(title, {
    body,
    icon: '/favicon.jpeg',
    tag: 'chezmoitogo',
  })
  if (onClickUrl) {
    notif.onclick = () => { window.focus(); window.location.href = onClickUrl }
  }
}


export const subscribeToPush = async () => {
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null
    const reg = await navigator.serviceWorker.ready
    let sub = await reg.pushManager.getSubscription()
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: null,
      })
    }
    const raw = JSON.parse(JSON.stringify(sub))
    const pushToken = raw.endpoint + '|web'
    const result = await registerPushToken(pushToken, 'web')
    if (!result?.error) {
      localStorage.setItem('cmt_push_token', pushToken)
    }
    return pushToken
  } catch {
    return null
  }
}

export const unsubscribeFromPush = async () => {
  const stored = localStorage.getItem('cmt_push_token')
  if (stored) {
    await unregisterPushToken(stored)
    localStorage.removeItem('cmt_push_token')
  }
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return
    const reg = await navigator.serviceWorker.ready
    const sub = await reg.pushManager.getSubscription()
    if (sub) await sub.unsubscribe()
  } catch {}
}
