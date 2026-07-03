const normalizePhone = (item) => {
  return item.phone || item.phone_number || item.user?.telephone || item.user?.phone || item.user?.phone_number || item.user?.whatsapp_number || '+22800000000'
}

const getUserType = (item) => {
  const t = item.user_type || item.user?.type || ''
  return t === 'agency' || t === 'agence' ? 'Agence' : 'Propriétaire'
}

const getNeighborhoodName = (item) => {
  if (item.neighborhood?.nom) return item.neighborhood.nom
  if (item.location) return item.location.split(',')[0].trim()
  return ''
}

const getContract = (item) => {
  const c = (item.contract_type || item.contract || '').toLowerCase()
  return c === 'vente' ? 'vente' : 'location'
}

const toModal = (item) => ({
  id: item.id,
  description: item.title || item.description,
  contract_type: item.contract === 'Vente' ? 'vente' : (item.contract_type || 'location'),
  price: item.prix || item.price,
  superficie: Number(item.surface_m2) || item.surface || item.superficie,
  nb_pieces: Number(item.nombre_de_chambres) || item.rooms || item.nb_pieces,
  property_type: typeof item.property_type === 'object' ? item.property_type : { nom: item.type || item.property_type },
  neighborhood: typeof item.neighborhood === 'object' ? item.neighborhood : { nom: (item.location || '').split(',')[0].trim() },
  ville: typeof item.neighborhood === 'object' ? item.neighborhood?.nom : (item.location || '').split(', ')[1],
  photo: item.photo || item.file_path,
  photos: item.photos || [item.photo || item.file_path].filter(Boolean),
  user: item.user || { id: item.user_id, name: 'Propriétaire', telephone: normalizePhone(item) },
  user_id: item.user_id || item.user?.id,
  user_type: item.user_type || item.user?.type || '',
  commodities: item.commodities || item.amenities || [],
  created_at: item.created_at || new Date().toISOString(),
})

const applyLocalFilters = (items, filters = {}) => {
  let filtered = [...items]
  if (filters.property_type_id) {
    filtered = filtered.filter(item =>
      item.property_type?.id == filters.property_type_id ||
      (item.property_type?.nom || item.type || '').toLowerCase() === String(filters.property_type_id).toLowerCase()
    )
  }
  if (filters.neighborhood_id) {
    filtered = filtered.filter(item =>
      item.neighborhood?.id == filters.neighborhood_id ||
      (item.neighborhood?.nom || (item.location || '').split(',')[0].trim() || '').toLowerCase() === String(filters.neighborhood_id).toLowerCase()
    )
  }
  if (filters.contract_type) {
    const target = filters.contract_type.toLowerCase()
    filtered = filtered.filter(item => {
      const c = (item.contract_type || item.contract || '').toLowerCase()
      return c === target
    })
  }
  if (filters.budget_min) {
    filtered = filtered.filter(item => (item.prix || item.price) >= parseInt(filters.budget_min))
  }
  if (filters.budget_min) {
    filtered = filtered.filter(item => (item.prix || item.price) >= parseInt(filters.budget_min))
  }
  if (filters.budget_max) {
    filtered = filtered.filter(item => (item.prix || item.price) <= parseInt(filters.budget_max))
  }
  return filtered
}

export { applyLocalFilters, getContract, toModal, normalizePhone, getUserType, getNeighborhoodName }
