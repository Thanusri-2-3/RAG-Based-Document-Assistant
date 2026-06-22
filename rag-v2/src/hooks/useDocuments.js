import { useState, useEffect, useCallback } from 'react'
import { getDocuments, deleteDocument as apiDelete } from '../services/api'
import { useApp } from '../context/AppContext'

export function useDocuments() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const { setDocCount } = useApp()

  const fetchDocuments = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getDocuments()
      setDocuments(data)
      setDocCount(data.length)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [setDocCount])

  const removeDocument = useCallback(async (filename) => {
    await apiDelete(filename)
    setDocuments(prev => {
      const next = prev.filter(d => d.filename !== filename)
      setDocCount(next.length)
      return next
    })
  }, [setDocCount])

  useEffect(() => { fetchDocuments() }, [fetchDocuments])

  return { documents, loading, error, fetchDocuments, removeDocument }
}
