import { useState } from 'react'
import { AppProvider } from './context/AppContext'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import ChatWindow from './components/ChatWindow'
import DocumentDrawer from './components/DocumentDrawer'

function AppInner() {
  const [messages, setMessages] = useState([])
  const [sources, setSources] = useState([])

  const handleNewChat = () => {
    setMessages([])
    setSources([])
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC] dark:bg-[#0C0C0F]">
      {/* Left sidebar — hidden on mobile */}
      <div className="hidden md:flex">
        <Sidebar onNewChat={handleNewChat} />
      </div>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 flex overflow-hidden">
          <ChatWindow
            messages={messages}
            setMessages={setMessages}
            sources={sources}
            setSources={setSources}
          />
        </main>
      </div>

      {/* Slide-over document drawer */}
      <DocumentDrawer />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  )
}
