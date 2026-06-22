import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, Layers } from 'lucide-react'
import SourceCard from './SourceCard'

export default function SourcePanel({ sources }) {
  return (
    <aside className="w-[320px] flex-shrink-0 border-l border-slate-100 dark:border-slate-800/60 bg-[#FAFBFC] dark:bg-[#0E0E12] flex flex-col overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 dark:border-slate-800/60">
        <BookOpen size={13} className="text-primary-500" />
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
          Sources
        </p>
        <AnimatePresence>
          {sources.length > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="ml-auto w-5 h-5 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-400 text-[10px] font-bold flex items-center justify-center"
            >
              {sources.length}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <AnimatePresence mode="popLayout">
          {sources.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-48 text-center px-4"
            >
              <Layers size={28} className="text-slate-200 dark:text-slate-700 mb-3" />
              <p className="text-xs text-slate-400 dark:text-slate-600 leading-relaxed">
                Source passages will appear here when you ask a question
              </p>
            </motion.div>
          ) : (
            sources.map((src, i) => (
              <SourceCard key={i} source={src} index={i} />
            ))
          )}
        </AnimatePresence>
      </div>
    </aside>
  )
}
