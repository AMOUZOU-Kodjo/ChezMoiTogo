// API configuration and utility functions

export const API_BASE = import.meta.env.VITE_API_BASE || 'https://chezmoitogo-production.up.railway.app/api'
export const PHOTO_BASE = import.meta.env.VITE_STORAGE_BASE || 'https://chezmoitogo-production.up.railway.app/storage'

// Utility function to get the full URL of a photo
export const getPhotoUrl = (photo) => {
  if (!photo) return null
  if (typeof photo === 'string' && photo.startsWith('http')) return photo
  const clean = typeof photo === 'string' ? photo.replace(/^storage\//, '') : photo
  return `${PHOTO_BASE}/${clean}`
}

// Utility function to get the first photo of a listing
export const getListingPhoto = (listing) => {
  if (!listing) return null
  const first = listing.photos?.[0]
  const src = listing.photo || listing.file_path
    || (typeof first === 'object' ? first?.file_path : first)
    || listing.images?.[0]
  return getPhotoUrl(src)
}

// Normalize API response data to always return an array
export const normalizeData = (data) => Array.isArray(data) ? data : data?.data || []
// Get the session token from localStorage
const getToken = () => localStorage.getItem('token')
// Generic fetch function with timeout and error handling
const apiFetch = async (url, options = {}) => {
  const { headers, ...rest } = options
  const controller = new AbortController() // Create an AbortController to handle request timeout
  const timeout = setTimeout(() => controller.abort(), 10000)
  try {// Perform the fetch request with the provided options and signal for timeout
    const res = await fetch(url, { ...rest, headers, signal: controller.signal })
    clearTimeout(timeout)
    if (!res.ok) {// If the response is not OK, try to parse the error message from the response body
      let msg = `HTTP ${res.status}`
      try { const body = await res.json(); msg = body.message || body.error || ''; if (body.errors) { const details = Object.values(body.errors).flat().join(', '); msg = msg ? `${msg} : ${details}` : details } } catch {}
      return { error: msg }
    }// If the response is OK, parse and return the JSON data
    return res.json()
  } catch (err) {
    clearTimeout(timeout)
    return { error: err.name === 'AbortError' ? 'timeout' : 'network' } // Return a generic error message for network errors or timeouts
  }
}

// API functions for fetching various resources from the backend
export const getPropertyTypes = async () => { // Fetch property types from the API
  try {
    const res = await fetch(`${API_BASE}/property-types`)// Make a GET request to the property-types endpoint
    if (!res.ok) throw new Error(`API ${res.status}`)
    const data = await res.json()
    return normalizeData(data)// Normalize the response data to always return an array
  } catch {
    return []// Return an empty array in case of an error
  }
}

// Fetch neighborhoods from the API
export const getNeighborhoods = async () => {
  try {
    const res = await fetch(`${API_BASE}/neighborhoods`)
    if (!res.ok) throw new Error(`API ${res.status}`)
    const data = await res.json()
    return normalizeData(data)
  } catch {
    return []
  }
}

// Fetch cities from the API

export const getCities = async () => {
  try {
    const res = await fetch(`${API_BASE}/cities`)
    if (!res.ok) throw new Error(`API ${res.status}`)
    const data = await res.json()
    return normalizeData(data)
  } catch {
    return []
  }
}

// Fetch amenities from the API

export const getAmenities = async () => {
  try {
    const res = await fetch(`${API_BASE}/amenities`)
    if (!res.ok) throw new Error(`API ${res.status}`)
    const data = await res.json()
    return normalizeData(data)
  } catch {
    return []
  }
}

// Fetch listings from the API with optional query parameters
export const getListings = async (params = {}) => {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => { if (v) qs.append(k, v) })
  const url = `${API_BASE}/listings${qs.toString() ? '?' + qs : ''}`
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`API ${res.status}`)
    const data = await res.json()
    return normalizeData(data)
  } catch {
    return []
  }
}


//  Fetch a single listing by ID from the API
export const getListing = async (id) => {
  try {
    const res = await fetch(`${API_BASE}/listings/${id}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    return json.data || json
  } catch {
    return null
  }
}

// Fetch the user's favorite listings from the API

export const getFavorites = async () => {
  const token = getToken()
  if (!token) return []
  const res = await fetch(`${API_BASE}/favorites?session_token=${encodeURIComponent(token)}`)
  if (!res.ok) return []
  const data = await res.json()
  return normalizeData(data)
}


// Add a listing to the user's favorites
export const addFavorite = async (listingId) => {
  const token = getToken()
  if (!token) return { error: 'non_connecte' }
  const params = new URLSearchParams({ session_token: token, listing_id: listingId })
  const res = await fetch(`${API_BASE}/favorites?session_token=${encodeURIComponent(token)}&listing_id=${encodeURIComponent(listingId)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
  })
  if (!res.ok) return { error: `HTTP ${res.status}` }
  return res.json()
}


// Remove a listing from the user's favorites
export const removeFavorite = async (listingId) => {
  const token = getToken()
  if (!token) return { error: 'non_connecte' }
  const params = new URLSearchParams({ session_token: token })
  const res = await fetch(`${API_BASE}/favorites/${listingId}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
  })
  if (!res.ok) return { error: `HTTP ${res.status}` }
  return res.json()
}

// Create a new listing with the provided form data

export const createListing = async (formData) => {
  const token = getToken()
  if (!token) return { error: 'non_connecte' }
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000)
    const res = await fetch(`${API_BASE}/listings`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
      signal: controller.signal,
    })
    clearTimeout(timeout)
    const json = await res.json()
    if (!res.ok) return json
    return json
  } catch {
    return { error: 'network' }
  }
}


// Fetch the user's own listings from the API
export const getMyListings = async () => {
  const token = getToken()
  if (!token) return []
  const result = await apiFetch(`${API_BASE}/my-listings`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  if (result.error) return []
  return normalizeData(result)
}


// Delete a listing by ID
export const hideListing = async (id) => {
  const token = getToken()
  if (!token) return { error: 'non_connecte' }
  return apiFetch(`${API_BASE}/listings/${id}/hide`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` }
  })
}


// Update the user's profile with the provided data
export const updateProfile = async (profileData) => {
  const token = getToken()
  if (!token) return { error: 'non_connecte' }
  const params = new URLSearchParams(profileData)
  return apiFetch(`${API_BASE}/auth/profile`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
  })
}


// Update the user's profile photo with the provided file and optional extra fields
export const updateProfilePhoto = async (file, extraFields = {}) => {
  const token = getToken()
  if (!token) return { error: 'non_connecte' }
  const fd = new FormData()
  fd.append('photo', file)
  fd.append('_method', 'PUT')
  Object.entries(extraFields).forEach(([k, v]) => fd.append(k, v))
  try {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      body: fd,
    })
    const json = await res.json()
    if (!res.ok) return { error: json.message || json.errors ? Object.values(json.errors).flat().join(', ') : 'upload_failed' }
    return json
  } catch {
    return { error: 'network' }
  }
}


// Logout the user by invalidating the session token
export const logout = async () => {
  const token = getToken()
  if (!token) return { error: 'non_connecte' }
  return apiFetch(`${API_BASE}/auth/logout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` }
  })
}

// Register a push notification token for the user
export const registerPushToken = async (pushToken, platform = 'web') => {
  const token = getToken()
  if (!token) return { error: 'non_connecte' }
  const params = new URLSearchParams({ token: pushToken, platform })
  return apiFetch(`${API_BASE}/push-tokens`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
  })
}


// Unregister a push notification token for the user
export const unregisterPushToken = async (pushToken) => {
  const token = getToken()
  if (!token) return { error: 'non_connecte' }
  const params = new URLSearchParams({ token: pushToken })
  return apiFetch(`${API_BASE}/push-tokens`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
  })
}
// Fetch the user's notifications from the API
// Moderation (admin)
export const getModerationQueue = async () => {
  const token = getToken()
  if (!token) return []
  const result = await apiFetch(`${API_BASE}/moderation/pending`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  if (result.error) return []
  return normalizeData(result)
}

// Approve a listing by ID

export const approveListing = async (id) => {
  const token = getToken()
  if (!token) return { error: 'non_connecte' }
  return apiFetch(`${API_BASE}/moderation/${id}/approve`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` }
  })
}


// Reject a listing by ID with an optional comment
export const rejectListing = async (id, comment = '') => {
  const token = getToken()
  if (!token) return { error: 'non_connecte' }
  const body = comment ? new URLSearchParams({ comment }) : undefined
  return apiFetch(`${API_BASE}/moderation/${id}/reject`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    ...(body ? { body } : {}),
  })
}


// Subscribe to alerts with the provided data, falling back to localStorage if the request fails
export const subscribeToAlerts = async (data) => {
  const params = new URLSearchParams(data)
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)
    const res = await fetch(`${API_BASE}/subscriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
      signal: controller.signal,
    })
    clearTimeout(timeout)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch {
    const storage = JSON.parse(localStorage.getItem('subscriptions') || '[]')
    storage.push({ ...data, created_at: new Date().toISOString() })
    localStorage.setItem('subscriptions', JSON.stringify(storage))
    return { success: true, fallback: true }
  }
}

// Send a contact message with the provided data, falling back to localStorage if the request fails
export const sendContactMessage = async (data) => {
  const params = new URLSearchParams(data)
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)
    const res = await fetch(`${API_BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
      signal: controller.signal,
    })
    clearTimeout(timeout)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch {
    const storage = JSON.parse(localStorage.getItem('contact_messages') || '[]')
    storage.push({ ...data, created_at: new Date().toISOString() })
    localStorage.setItem('contact_messages', JSON.stringify(storage))
    return { success: true, fallback: true }
  }
}


// User authentication functions

export const loginWithPassword = async (email, password) => {
  const params = new URLSearchParams({ email, password })
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
      signal: controller.signal,
    })
    clearTimeout(timeout)
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw new Error(data.message || 'Email ou mot de passe incorrect')
    }
    return res.json()
  } catch (err) {
    return { error: err.message }
  }
}


// User registration function
export const forgotPassword = async (email) => {
  const params = new URLSearchParams({ email })
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
      signal: controller.signal,
    })
    clearTimeout(timeout)
    if (!res.ok) throw new Error('Erreur')
    return res.json()
  } catch {
    return { error: 'Impossible d\'envoyer l\'email de réinitialisation' }
  }
}


// Reset the user's password with the provided data
export const resetPassword = async (data) => {
  const params = new URLSearchParams(data)
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)
    const res = await fetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
      signal: controller.signal,
    })
    clearTimeout(timeout)
    if (!res.ok) throw new Error('Erreur')
    return res.json()
  } catch {
    return { error: 'Impossible de réinitialiser le mot de passe' }
  }
}


// Messaging functions
export const getConversations = async () => {
  const token = getToken()
  if (!token) return []
  const result = await apiFetch(`${API_BASE}/conversations`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  if (result.error) return []
  return normalizeData(result)
}

//
// Fetch a single conversation by ID
export const getConversation = async (id) => {
  const token = getToken()
  if (!token) throw new Error('non_connecte')
  const res = await fetch(`${API_BASE}/conversations/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error('Erreur')
  const json = await res.json()
  return json.data || json
}


// Start a new conversation for a specific listing
export const startConversation = async (listingId) => {
  const token = getToken()
  if (!token) throw new Error('non_connecte')
  const res = await fetch(`${API_BASE}/listings/${listingId}/contact`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    const text = await res.text()
    let msg = res.status === 500 ? 'Le service de messagerie est momentanément indisponible. Réessayez plus tard.' : 'Erreur'
    try { const body = JSON.parse(text); msg = body.message || body.error || msg } catch {}
    throw new Error(msg)
  }
  const json = await res.json()
  return json.data || json
}


// Fetch messages for a specific conversation
export const getMessages = async (conversationId) => {
  const token = getToken()
  if (!token) return []
  const result = await apiFetch(`${API_BASE}/conversations/${conversationId}/messages`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  if (result.error) return []
  return normalizeData(result)
}


// Send a message in a specific conversation, optionally with a file attachment and reply reference
export const sendMessage = async (conversationId, content, file = null, type = 'texte', replyToId = null) => {
  const token = getToken()
  if (!token) throw new Error('non_connecte')

  const formData = new FormData()
  formData.append('type', type)

  // Pour le type 'texte'
  if (type === 'texte') {
    formData.append('contenu', content || '')
  } else {
    // Pour les photos et audios
    if (content && typeof content === 'string' && content.trim().length > 0) {
      formData.append('contenu', content)
    }
    if (file) {
      formData.append('fichier', file)
    }
  }

  if (replyToId) {
    formData.append('replied_message_id', replyToId)
  }

  try {
    const res = await fetch(`${API_BASE}/conversations/${conversationId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
        // NE PAS mettre 'Content-Type' ici ! Le navigateur le gère automatiquement avec le boundary
      },
      body: formData,
    })// Perform the fetch request to send the message

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}))
      throw new Error(errorData.message || `Erreur ${res.status}`)
    }
// Parse the response JSON and return the message data
    const json = await res.json()
    return json.data || json
  } catch (error) {
    console.error('Erreur sendMessage:', error)
    throw error
  }
}
// Delete a specific message from a conversation
export const deleteMessage = async (conversationId, messageId) => {
  const token = getToken()
  if (!token) throw new Error('non_connecte')
  const res = await fetch(`${API_BASE}/conversations/${conversationId}/messages/${messageId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error('Erreur')
  return true
}
// Delete a conversation by ID
export const deleteConversation = async (id) => {
  const token = getToken()
  if (!token) return { error: 'non_connecte' }
  return apiFetch(`${API_BASE}/conversations/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  })
}
// Mark a conversation as read by ID
export const markConversationRead = async (conversationId) => {
  const token = getToken()
  if (!token) return { error: 'non_connecte' }
  return apiFetch(`${API_BASE}/conversations/${conversationId}/read`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` }
  })
}
