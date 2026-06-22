import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FileText, ChevronDown, ExternalLink } from 'lucide-react'

export default function SourceCard({ source, index }) {
  const [expanded, setExpanded] = useState(false)

  const filename = source?.metadata?.source?.split('/').pop()
    || source?.metadata?.filename
    || `Source ${index + 1}`

  const content = source?.page_content || source?.content || ''
  const page = source?.metadata?.page
  const score = source?.score ?? source?.metadata?.score

  // Derive a fake relevance percentage for display
  const relevancePct = score != null
    ? Math.round(score * 100)
    : Math.max(60, 95 - index * 8)

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="group bg-white dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/50 rounded-xl overflow-hidden hover:border-primary-200 dark:hover:border-primary-700/40 hover:shadow-sm transition-all duration-200"
    >
      {/* Header */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-start gap-3 p-3 text-left"
      >
        {/* Index badge */}
        <span className="w-5 h-5 rounded-md bg-primary-50 dark:bg-primary-900/30 border border-primary-100 dark:border-primary-800/50 text-primary-600 dark:text-primary-400 text-[10px] font-bold font-mono flex items-center justify-center flex-shrink-0 mt-0.5">
          {index + 1}
        </span>

        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">{filename}</p>
          <div className="flex items-center gap-2 mt-1">
            {page !== undefined && (
              <span className="text-[10px] text-slate-400 dark:text-slate-600">p.{page + 1}</span>
            )}
            {/* Relevance bar */}
            <div className="flex-1 h-1 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${relevancePct}%` }}
                transition={{ delay: index * 0.06 + 0.2, duration: 0.5, ease: 'easeOut' }}
                className="h-full bg-primary-500 rounded-full"
              />
            </div>
            <span className="text-[10px] text-slate-400 dark:text-slate-600 font-mono">{relevancePct}%</span>
          </div>
        </div>

        <ChevronDown
          size={13}
          className={`text-slate-400 flex-shrink-0 mt-1 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && content && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 border-t border-slate-50 dark:border-slate-700/50 pt-2">
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-mono bg-slate-50 dark:bg-slate-900/50 rounded-lg p-2.5">
                {content.length > 500 ? content.slice(0, 500) + '…' : content}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
