import { useState } from 'react'
import { FileText, Trash2, Layers } from 'lucide-react'
import { motion } from 'framer-motion'

export default function DocumentCard({ doc, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirming) { setConfirming(true); setTimeout(() => setConfirming(false), 3000); return }
    setDeleting(true)
    await onDelete(doc.filename)
  }

  return (
    <motion.div
      layout
      exit={{ opacity: 0, scale: 0.95 }}
      className="group flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
    >
      <div className="w-8 h-8 rounded-lg bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800/40 flex items-center justify-center flex-shrink-0">
        <FileText size={14} className="text-primary-600 dark:text-primary-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">{doc.filename}</p>
        <div className="flex items-center gap-1 mt-0.5">
          <Layers size={10} className="text-slate-400" />
          <span className="text-xs text-slate-400 dark:text-slate-600">{doc.chunks} chunks</span>
        </div>
      </div>
      <button
        onClick={handleDelete}
        disabled={deleting}
        className={`flex-shrink-0 text-xs px-2 py-1 rounded-lg transition-all duration-150 ${
          confirming
            ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
            : 'text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100'
        }`}
      >
        {deleting
          ? <div className="w-3.5 h-3.5 border border-red-400 border-t-transparent rounded-full animate-spin" />
          : confirming ? 'Confirm?' : <Trash2 size={13} />
        }
      </button>
    </motion.div>
  )
}
