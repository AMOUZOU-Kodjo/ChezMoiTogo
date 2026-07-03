export function getProfileScore(user) {
  if (!user) return 0
  let s = 0
  if (user.prenom || user.name) s += 35
  if (user.nom) s += 35
  if (user.email) s += 30
  return s
}

export const roleLabel = (u) => {
  if (!u) return ''
  const t = u.user_type || u.type || u.role || ''
  if (t === 'agency' || t === 'agence') return 'Agence'
  if (t === 'offreur' || t === 'proprietaire' || t === 'owner') return 'Propriétaire'
  if (t === 'particulier') return 'Particulier'
  if (t === 'demandeur') return 'Demandeur'
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : ''
}
