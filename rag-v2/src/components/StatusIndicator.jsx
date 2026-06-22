import { useEffect } from 'react'
import { getStatus } from '../services/api'
import { useApp } from '../context/AppContext'

export default function StatusIndicator() {
  const { backendOk, setBackendOk, setDocCount, setEmbModel, docCount, embModel } = useApp()

  useEffect(() => {
    getStatus()
      .then(d => {
        setBackendOk(true)
        setDocCount(d.documents ?? 0)
        setEmbModel(d.embedding_model?.split('/').pop() ?? '')
      })
      .catch(() => setBackendOk(false))
  }, [setBackendOk, setDocCount, setEmbModel])

  return (
    <div className="hidden md:flex items-center gap-3">
      <Pill
        ok={backendOk}
        label={backendOk === null ? 'Connecting…' : backendOk ? 'Connected' : 'Offline'}
      />
      {backendOk && docCount !== null && (
        <Pill ok label={`${docCount} doc${docCount !== 1 ? 's' : ''}`} />
      )}
      {backendOk && embModel && (
        <Pill ok label={embModel} mono />
      )}
    </div>
  )
}

function Pill({ ok, label, mono }) {
  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border transition-colors ${
      ok === null
        ? 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-900/20 dark:border-amber-700/40 dark:text-amber-400'
        : ok
          ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-700/40 dark:text-emerald-400'
          : 'bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-700/40 dark:text-red-400'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${
        ok === null ? 'bg-amber-400 animate-pulse' : ok ? 'bg-emerald-500' : 'bg-red-500'
      }`} />
      <span className={mono ? 'font-mono' : ''}>{label}</span>
    </div>
  )
}
