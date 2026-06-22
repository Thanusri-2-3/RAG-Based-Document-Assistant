import StatusIndicator from './StatusIndicator'
import ThemeToggle from './ThemeToggle'
import { Sparkles } from 'lucide-react'

export default function Header() {
  return (
    <header className="h-12 flex items-center justify-between px-4 border-b border-slate-100 dark:border-slate-800/60 bg-white/80 dark:bg-[#111115]/80 backdrop-blur-sm flex-shrink-0">
      {/* Mobile logo */}
      <div className="flex md:hidden items-center gap-2">
        <div className="w-6 h-6 rounded-md bg-primary-600 flex items-center justify-center">
          <Sparkles size={12} className="text-white" />
        </div>
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">RAG Assistant</span>
      </div>

      <div className="hidden md:block" />

      <div className="flex items-center gap-3">
        <StatusIndicator />
        <div className="w-px h-4 bg-slate-200 dark:bg-slate-700" />
        <ThemeToggle />
      </div>
    </header>
  )
}
