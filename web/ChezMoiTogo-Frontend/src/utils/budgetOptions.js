// ============================================================
// budgetOptions.js - Génère les paliers de budget pour les filtres
// ============================================================

// Paliers prédéfinis pour les options de budget
const STEPS = [25000, 50000, 100000, 150000, 200000, 250000, 500000, 1000000, 2000000, 5000000, 10000000, 20000000, 50000000]

// Exporte la fonction qui génère les options de budget dynamiques
export const generateBudgetOptions = (listings) => {
  // Calcule le prix maximum parmi toutes les annonces
  const max = Math.max(...listings.map(l => l.prix || l.price || 0), 0)
  // Si pas de prix max, retourne un tableau vide
  if (!max) return []
  // Filtre les paliers pour garder ceux ≤ au prix max
  const options = STEPS.filter(v => v <= max)
  // Dernier palier ou valeur calculée si max plus grand que tous les paliers
  const last = options[options.length - 1] || STEPS.find(v => v >= max) || max
  // Ajoute un palier arrondi si le dernier palier est inférieur au max
  if (last < max) options.push(last < 1000000 ? Math.ceil(max / 100000) * 100000 : Math.ceil(max / 1000000) * 1000000)
  // Retourne les options formatées en FCFA
  return options.map(v => ({ value: v, label: v >= 1000000 ? `≤ ${(v / 1000000).toFixed(0).replace('.', ',')} M FCFA` : `≤ ${v.toLocaleString('fr-FR')} FCFA` }))
}
