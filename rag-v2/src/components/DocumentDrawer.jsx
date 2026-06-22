import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, FolderOpen, Search, RefreshCw, FileSearch } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useDocuments } from '../hooks/useDocuments'
import DocumentCard from './DocumentCard'
import UploadZone from './UploadZone'

export default function DocumentDrawer() {
  const { drawerOpen, setDrawerOpen } = useApp()
  const { documents, loading, fetchDocuments, removeDocument } = useDocuments()
  const [search, setSearch] = useState('')

  const filtered = documents.filter(d =>
    d.filename.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async (filename) => {
    await removeDocument(filename)
  }

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/20 dark:bg-black/50 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 h-full w-[420px] max-w-full z-50 bg-white dark:bg-[#111115] border-l border-slate-100 dark:border-slate-800/60 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800/60">
              <div className="flex items-center gap-2.5">
                <FolderOpen size={16} className="text-primary-500" />
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Document Library</p>
                  <p className="text-xs text-slate-400 mt-0.5">{documents.length} documents indexed</p>
                </div>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:text-slate-300 dark:hover:bg-slate-800 transition-colors"
              >
                <X size={15} />
              </button>
            </div>

            {/* Upload zone */}
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/60">
              <UploadZone onUploaded={fetchDocuments} />
            </div>

            {/* Search */}
            <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800/60">
              <div className="flex items-center gap-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 focus-within:border-primary-400 transition-colors">
                <Search size={13} className="text-slate-400 flex-shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search documents…"
                  className="flex-1 text-sm bg-transparent outline-none text-slate-700 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-600"
                />
              </div>
            </div>

            {/* Documents list */}
            <div className="flex-1 overflow-y-auto px-3 py-2">
              {loading ? (
                <div className="space-y-2 px-2">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-12 bg-slate-100 dark:bg-slate-800/60 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-center px-6">
                  <FileSearch size={28} className="text-slate-200 dark:text-slate-700 mb-3" />
                  <p className="text-sm text-slate-400 dark:text-slate-600">
                    {search ? 'No documents match your search' : 'No documents yet — upload your first PDF above'}
                  </p>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {filtered.map(doc => (
                    <DocumentCard key={doc.filename} doc={doc} onDelete={handleDelete} />
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Refresh footer */}
            <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800/60">
              <button
                onClick={fetchDocuments}
                disabled={loading}
                className="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              >
                <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                Refresh list
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
