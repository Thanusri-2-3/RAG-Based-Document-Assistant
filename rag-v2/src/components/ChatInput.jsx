import { useRef, useState } from 'react'
import { Send, Paperclip } from 'lucide-react'

export default function ChatInput({ onSend, loading, disabled }) {
  const [value, setValue] = useState('')
  const ref = useRef(null)

  const submit = () => {
    const q = value.trim()
    if (!q || loading || disabled) return
    onSend(q)
    setValue('')
    ref.current?.focus()
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() }
  }

  return (
    <div className="relative flex items-end gap-2 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm focus-within:border-primary-500 dark:focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/10 transition-all duration-200 px-4 py-3">
      <textarea
        ref={ref}
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={handleKey}
        placeholder="Ask anything about your documents…"
        disabled={disabled}
        rows={1}
        className="flex-1 bg-transparent text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-600 resize-none outline-none leading-relaxed max-h-40 overflow-y-auto disabled:cursor-not-allowed"
        style={{ fieldSizing: 'content' }}
      />
      <button
        onClick={submit}
        disabled={!value.trim() || loading || disabled}
        className="w-8 h-8 rounded-xl bg-primary-600 hover:bg-primary-700 disabled:bg-slate-200 dark:disabled:bg-slate-700 disabled:cursor-not-allowed text-white disabled:text-slate-400 dark:disabled:text-slate-600 flex items-center justify-center transition-all duration-150 flex-shrink-0"
        aria-label="Send"
      >
        {loading
          ? <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          : <Send size={13} />
        }
      </button>
    </div>
  )
}
