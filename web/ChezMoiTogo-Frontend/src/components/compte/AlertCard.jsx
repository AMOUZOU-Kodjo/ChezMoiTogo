import { Bell, Clock, Trash2 } from 'lucide-react'

const contractLabels = { location: 'Location', vente: 'Vente' }
const budgetLabels = {
  '50000': '50 000 F', '100000': '100 000 F', '200000': '200 000 F',
  '500000': '500 000 F', '1000000': '1 000 000 F', '5000000': '5 000 000 F',
}

const AlertCard = ({ sub, onDelete, delay = 0 }) => {
  const contractLabel = contractLabels[sub.contract_type] || sub.contract_type || null
  const budgetLabel = budgetLabels[sub.budget_max] || sub.budget_max || null
  return (
    <div
      className="group bg-white rounded-2xl border border-gray-100 overflow-hidden cursor-default transition-all duration-500 hover:shadow-[0_20px_60px_rgba(26,107,74,0.15),0_8px_20px_rgba(0,0,0,0.06)] hover:-translate-y-2 hover:border-[#1A6B4A]/20"
      style={{ animation: 'fadeUp 0.5s ease both', animationDelay: `${delay}ms` }}
    >
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#E6F2ED] to-[#D1E8DC] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
              <Bell size={18} className="text-[#1A6B4A]" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{sub.email}</p>
              <p className="flex items-center gap-1 text-[11px] text-gray-400 mt-0.5">
                <Clock size={10} />
                {sub.created_at
                  ? `Créée le ${new Date(sub.created_at).toLocaleDateString('fr-FR')}`
                  : 'Date inconnue'}
              </p>
            </div>
          </div>
          <button
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-transparent text-gray-300 border-none cursor-pointer transition-all duration-300 hover:bg-red-50 hover:text-red-500 hover:scale-110 text-red-500 opacity-100 group-hover:opacity-100"
            onClick={onDelete}
            title="Supprimer l'alerte"
          >
            <Trash2 size={14} />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-3">
          {contractLabel && (
            <span className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border border-green-200 shadow-xs">
              {contractLabel}
            </span>
          )}
          {sub.property_type_id && (
            <span className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border border-blue-200 shadow-xs">
              Type #{sub.property_type_id}
            </span>
          )}
          {sub.neighborhood_id && (
            <span className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-gradient-to-r from-purple-50 to-violet-50 text-purple-700 border border-purple-200 shadow-xs">
              Quartier #{sub.neighborhood_id}
            </span>
          )}
          {budgetLabel && (
            <span className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 text-amber-700 border border-amber-200 shadow-xs">
              ≤ {budgetLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default AlertCard
