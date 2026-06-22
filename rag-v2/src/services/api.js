import axios from 'axios'

const BASE_URL = 'http://localhost:8000'

const api = axios.create({ baseURL: BASE_URL, timeout: 30000 })

export const uploadDocument = (file) => {
  const fd = new FormData()
  fd.append('file', file)
  return api.post('/ingest', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
}

export const getDocuments = () => api.get('/documents').then(r => r.data)
export const deleteDocument = (filename) => api.delete(`/documents/${encodeURIComponent(filename)}`).then(r => r.data)
export const queryDocuments = (question) => api.post('/query', { question }).then(r => r.data)
export const getStatus = () => api.get('/status').then(r => r.data)

export default api
