import { createContext, useContext, useState, useEffect } from 'react'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [docCount, setDocCount] = useState(null)
  const [backendOk, setBackendOk] = useState(null)
  const [embModel, setEmbModel] = useState(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <AppContext.Provider value={{ dark, setDark, drawerOpen, setDrawerOpen, docCount, setDocCount, backendOk, setBackendOk, embModel, setEmbModel }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
