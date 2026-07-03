import { ChevronLeft, ChevronRight } from 'lucide-react'

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null

  const pages = []
  const delta = 1
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '…') {
      pages.push('…')
    }
  }

  return (
    <nav className="flex items-center justify-center gap-1.5 mt-10 flex-wrap" aria-label="Navigation des pages">
      <button
        className={`min-w-[38px] h-[38px] rounded-xl border-2 border-gray-200 bg-white text-gray-600 text-xs font-semibold flex items-center justify-center px-2.5 transition-all duration-200 ${
          currentPage === 1
            ? 'opacity-30 cursor-not-allowed'
            : 'hover:border-[#068374] hover:text-[#068374] hover:bg-[#E6F2ED] cursor-pointer hover:shadow-md hover:-translate-y-0.5'
        }`}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Page précédente"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
      </button>

      {pages.map((p, i) =>
        p === '…'
          ? <span key={`dot-${i}`} className="text-gray-400 text-xs px-0.5 leading-[38px]">…</span>
          : <button
              key={p}
              className={`min-w-[38px] h-[38px] rounded-xl text-xs font-semibold flex items-center justify-center px-2.5 transition-all duration-200 ${
                p === currentPage
                  ? 'bg-gradient-to-r from-[#068374] to-[#0a9e8a] text-white shadow-lg shadow-[#068374]/30'
                  : 'border-2 border-gray-200 bg-white text-gray-600 hover:border-[#068374] hover:text-[#068374] hover:bg-[#E6F2ED] cursor-pointer hover:shadow-md hover:-translate-y-0.5'
              }`}
              onClick={() => onPageChange(p)}
              aria-current={p === currentPage ? 'page' : undefined}
            >
              {p}
            </button>
      )}

      <button
        className={`min-w-[38px] h-[38px] rounded-xl border-2 border-gray-200 bg-white text-gray-600 text-xs font-semibold flex items-center justify-center px-2.5 transition-all duration-200 ${
          currentPage === totalPages
            ? 'opacity-30 cursor-not-allowed'
            : 'hover:border-[#068374] hover:text-[#068374] hover:bg-[#E6F2ED] cursor-pointer hover:shadow-md hover:-translate-y-0.5'
        }`}
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label="Page suivante"
      >
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </nav>
  )
}

export default Pagination
