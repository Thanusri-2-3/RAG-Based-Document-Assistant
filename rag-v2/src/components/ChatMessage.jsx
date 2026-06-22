import { motion } from 'framer-motion'
import { Sparkles, User } from 'lucide-react'

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
        isUser
          ? 'bg-slate-200 dark:bg-slate-700'
          : 'bg-primary-600'
      }`}>
        {isUser
          ? <User size={13} className="text-slate-600 dark:text-slate-300" />
          : <Sparkles size={13} className="text-white" />
        }
      </div>

      {/* Content */}
      <div className={`max-w-[82%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? 'bg-primary-600 text-white rounded-tr-sm'
            : 'bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-700/50 rounded-tl-sm shadow-sm'
        }`}>
          <MessageContent content={message.content} />
        </div>
        <span className="text-[10px] text-slate-400 dark:text-slate-600 px-1">
          {message.time || ''}
        </span>
      </div>
    </motion.div>
  )
}

// Simple renderer: preserves line breaks and code blocks
function MessageContent({ content }) {
  if (!content) return null
  const parts = content.split(/(```[\s\S]*?```)/g)
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('```')) {
          const code = part.replace(/```(\w+)?\n?/, '').replace(/```$/, '')
          return (
            <pre key={i} className="mt-2 mb-1 bg-slate-900 text-slate-100 rounded-lg p-3 text-xs font-mono overflow-x-auto whitespace-pre-wrap">
              {code}
            </pre>
          )
        }
        return (
          <span key={i} className="whitespace-pre-wrap">{part}</span>
        )
      })}
    </>
  )
}
