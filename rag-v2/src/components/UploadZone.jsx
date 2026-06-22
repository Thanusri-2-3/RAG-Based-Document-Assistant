import { useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, CheckCircle, X, AlertCircle } from 'lucide-react'
import { uploadDocument } from '../services/api'

export default function UploadZone({ onUploaded }) {
  const [dragging, setDragging] = useState(false)
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const [results, setResults] = useState({})
  const inputRef = useRef(null)

  const addFiles = (fl) => {
    const pdfs = Array.from(fl).filter(f => f.type === 'application/pdf')
    setFiles(prev => {
      const existing = new Set(prev.map(f => f.name))
      return [...prev, ...pdfs.filter(f => !existing.has(f.name))]
    })
  }

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files)
  }, [])

  const upload = async () => {
    setUploading(true)
    const res = {}
    for (const file of files) {
      try {
        await uploadDocument(file)
        res[file.name] = 'ok'
      } catch (err) {
        res[file.name] = err.response?.data?.detail || 'Failed'
      }
    }
    setResults(res)
    setUploading(false)
    const allOk = Object.values(res).every(v => v === 'ok')
    if (allOk) {
      onUploaded?.()
      setTimeout(() => { setFiles([]); setResults({}) }, 1500)
    } else {
      onUploaded?.()
    }
  }

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 ${
          dragging
            ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/10'
            : 'border-slate-200 dark:border-slate-700 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-slate-50 dark:hover:bg-slate-800/30'
        }`}
      >
        <input ref={inputRef} type="file" accept=".pdf" multiple className="hidden" onChange={e => addFiles(e.target.files)} />
        <motion.div animate={{ scale: dragging ? 1.05 : 1 }}>
          <Upload size={24} className={`mx-auto mb-2.5 transition-colors ${dragging ? 'text-primary-500' : 'text-slate-400'}`} />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Drop PDF files here</p>
          <p className="text-xs text-slate-400 dark:text-slate-600 mt-1">or click to browse</p>
        </motion.div>
      </div>

      {/* File list */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-2">
            {files.map(f => {
              const r = results[f.name]
              return (
                <div key={f.name} className="flex items-center gap-2.5 px-3 py-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-sm">
                  <FileText size={14} className="text-primary-500 flex-shrink-0" />
                  <span className="flex-1 text-slate-700 dark:text-slate-300 truncate text-xs">{f.name}</span>
                  {r === 'ok' && <CheckCircle size={14} className="text-emerald-500 flex-shrink-0" />}
                  {r && r !== 'ok' && <span className="text-xs text-red-500 flex-shrink-0">{r}</span>}
                  {uploading && !r && <div className="w-3.5 h-3.5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />}
                  {!uploading && !r && (
                    <button onClick={e => { e.stopPropagation(); setFiles(prev => prev.filter(x => x.name !== f.name)) }} className="text-slate-400 hover:text-red-500 transition-colors">
                      <X size={13} />
                    </button>
                  )}
                </div>
              )
            })}

            {!uploading && !Object.keys(results).length && (
              <button
                onClick={upload}
                className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Upload size={14} />
                Upload {files.length} file{files.length !== 1 ? 's' : ''}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
