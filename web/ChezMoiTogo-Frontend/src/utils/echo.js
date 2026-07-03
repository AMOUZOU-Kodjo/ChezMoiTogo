import Echo from 'laravel-echo'
import Pusher from 'pusher-js'

let echoInstance = null

export const getEcho = () => {
  if (echoInstance) return echoInstance

  const token = localStorage.getItem('token')

  if (!token) return null

  const appKey = import.meta.env.VITE_REVERB_APP_KEY
  const host = import.meta.env.VITE_REVERB_HOST

  if (!appKey || !host) return null

  window.Pusher = Pusher

  echoInstance = new Echo({
    broadcaster: 'reverb',
    key: appKey,
    wsHost: host,
    wsPort: 443,
    wssPort: 443,
    forceTLS: true,
    enabledTransports: ['wss'],
    authEndpoint: `${import.meta.env.VITE_API_BASE || 'https://chezmoitogo-production.up.railway.app/api'}/broadcasting/auth`,
    auth: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  })

  return echoInstance
}

export const disconnectEcho = () => {
  if (echoInstance) {
    echoInstance.disconnect()
    echoInstance = null
  }
}
