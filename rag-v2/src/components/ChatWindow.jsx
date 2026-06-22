import { useState, useRef, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles, FileSearch, BarChart2, Shield, Key } from 'lucide-react'
import { queryDocuments } from '../services/api'
import ChatMessage from '../components/ChatMessage'
import ChatInput from '../components/ChatInput'
import TypingIndicator from '../components/TypingIndicator'
import SourcePanel from '../components/SourcePanel'

const SUGGESTIONS = [
  { icon: FileSearch, label: 'Summarize all uploaded documents' },
  { icon: BarChart2, label: 'Compare the policies across documents' },
  { icon: Shield, label: 'What are the security requirements?' },
  { icon: Key, label: 'Extract all key terms and definitions' },
]

const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export default function ChatWindow({ messages, setMessages, sources, setSources }) {
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const hasMessages = messages.length > 0

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const send = async (question) => {
    setMessages(prev => [...prev, { role: 'user', content: question, time: now() }])
    setSources([])
    setLoading(true)

    try {
      const data = await queryDocuments(question)
      setMessages(prev => [...prev, { role: 'assistant', content: data.answer, time: now() }])
      if (data.source_chunks?.length) setSources(data.source_chunks)
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Something went wrong: ${err.response?.data?.detail || err.message}`,
        time: now(),
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Chat column */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <AnimatePresence mode="wait">
          {!hasMessages ? (
            /* ─── Welcome screen ─── */
            <motion.div
              key="welcome"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center px-6 pb-8"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 260, damping: 20 }}
                className="w-14 h-14 rounded-2xl bg-primary-600 flex items-center justify-center mb-6 shadow-lg shadow-primary-500/20"
              >
                <Sparkles size={24} className="text-white" />
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="text-2xl font-semibold text-slate-800 dark:text-slate-100 text-center text-balance"
              >
                What would you like to know?
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-sm text-slate-500 dark:text-slate-500 mt-2 mb-8 text-center"
              >
                Ask anything about your uploaded documents
              </motion.p>

              {/* Suggestion chips */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="grid grid-cols-2 gap-2 w-full max-w-lg mb-8"
              >
                {SUGGESTIONS.map(({ icon: Icon, label }) => (
                  <button
                    key={label}
                    onClick={() => send(label)}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-primary-50/50 dark:hover:bg-primary-900/10 text-left transition-all duration-200 group shadow-sm"
                  >
                    <Icon size={14} className="text-primary-500 flex-shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-600 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200 leading-relaxed">
                      {label}
                    </span>
                  </button>
                ))}
              </motion.div>

              {/* Input centered */}
              <div className="w-full max-w-lg">
                <ChatInput onSend={send} loading={loading} />
              </div>
            </motion.div>
          ) : (
            /* ─── Chat messages ─── */
            <motion.div
              key="chat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
                <div className="chat-width mx-auto space-y-5">
                  {messages.map((msg, i) => (
                    <ChatMessage key={i} message={msg} />
                  ))}
                  <AnimatePresence>
                    {loading && <TypingIndicator />}
                  </AnimatePresence>
                  <div ref={bottomRef} />
                </div>
              </div>

              {/* Sticky input */}
              <div className="px-6 pb-5 pt-3 border-t border-slate-100 dark:border-slate-800/60 bg-[#F8FAFC]/80 dark:bg-[#0C0C0F]/80 backdrop-blur-sm">
                <div className="chat-width mx-auto">
                  <ChatInput onSend={send} loading={loading} />
                  <p className="text-center text-[10px] text-slate-400 dark:text-slate-600 mt-2">
                    Enter to send · Shift+Enter for new line
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sources panel — hidden on mobile */}
      <div className="hidden lg:flex">
        <SourcePanel sources={sources} />
      </div>
    </div>
  )
}
