import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, FolderOpen, Settings, MessageSquare, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react'
import { useApp } from '../context/AppContext'

const RECENT = {
  Today: ['Refund policy analysis', 'Security requirements'],
  Yesterday: ['Resume comparison', 'Contract key terms'],
}

export default function Sidebar({ onNewChat, currentPrompt }) {
  const { setDrawerOpen } = useApp()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <motion.aside
      animate={{ width: collapsed ? 56 : 260 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="flex-shrink-0 flex flex-col h-full bg-white dark:bg-[#111115] border-r border-slate-100 dark:border-slate-800/60 relative overflow-hidden"
    >
      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(c => !c)}
        className="absolute top-3 right-3 z-10 w-6 h-6 flex items-center justify-center rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:text-slate-300 dark:hover:bg-slate-800 transition-colors"
        aria-label="Toggle sidebar"
      >
        {collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
      </button>

      {/* Logo */}
      <div className={`flex items-center gap-2.5 px-4 py-4 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-7 h-7 rounded-lg bg-primary-600 flex items-center justify-center flex-shrink-0">
          <Sparkles size={14} className="text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.15 }}
              className="text-sm font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap"
            >
              RAG Assistant
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* New Chat */}
      <div className={`px-3 pb-3 ${collapsed ? 'flex justify-center' : ''}`}>
        <button
          onClick={onNewChat}
          className={`flex items-center gap-2.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium transition-colors ${
            collapsed ? 'w-9 h-9 justify-center' : 'w-full px-3 py-2.5'
          }`}
        >
          <Plus size={15} />
          {!collapsed && <span>New chat</span>}
        </button>
      </div>

      {/* Nav items */}
      <div className={`px-3 space-y-0.5 pb-3 border-b border-slate-100 dark:border-slate-800/60 ${collapsed ? 'flex flex-col items-center' : ''}`}>
        <NavItem icon={FolderOpen} label="Documents" onClick={() => setDrawerOpen(true)} collapsed={collapsed} />
        <NavItem icon={Settings} label="Settings" onClick={() => {}} collapsed={collapsed} />
      </div>

      {/* Recent chats */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 overflow-y-auto px-3 py-3 space-y-4"
          >
            {Object.entries(RECENT).map(([period, chats]) => (
              <div key={period}>
                <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-600 uppercase tracking-wider px-2 mb-1.5">{period}</p>
                {chats.map(chat => (
                  <button
                    key={chat}
                    className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-left text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200 transition-colors group"
                  >
                    <MessageSquare size={13} className="flex-shrink-0 text-slate-400 group-hover:text-primary-500" />
                    <span className="truncate">{chat}</span>
                  </button>
                ))}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  )
}

function NavItem({ icon: Icon, label, onClick, collapsed }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2.5 rounded-lg text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200 transition-colors ${
        collapsed ? 'w-9 h-9 justify-center' : 'w-full px-2 py-2'
      }`}
      title={collapsed ? label : undefined}
    >
      <Icon size={15} />
      {!collapsed && <span>{label}</span>}
    </button>
  )
}
