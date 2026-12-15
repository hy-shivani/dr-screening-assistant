'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/components/theme-provider'

export function ThemeToggle({
  variant = 'default',
  className = '',
}: {
  variant?: 'default' | 'sidebar'
  className?: string
}) {
  const { theme, toggleTheme, mounted } = useTheme()
  const isDark = theme === 'dark'

  const baseClasses =
    variant === 'sidebar'
      ? 'relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#DDF3EA] hover:bg-white/15 transition-colors cursor-pointer'
      : 'relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/80 text-[#123F46] dark:text-[#DDF3EA] hover:border-[#36A69A]/60 hover:bg-[#DDF3EA]/50 dark:hover:bg-[#123F46]/80 transition-all cursor-pointer shadow-xs'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`${baseClasses} ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {mounted && isDark ? (
          <motion.span
            key="moon"
            initial={{ opacity: 0, rotate: -35, scale: 0.75 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 35, scale: 0.75 }}
            transition={{ duration: 0.22 }}
            className="flex items-center justify-center"
          >
            <Moon className="h-[18px] w-[18px] text-[#36A69A]" strokeWidth={1.85} />
          </motion.span>
        ) : (
          <motion.span
            key="sun"
            initial={{ opacity: 0, rotate: 35, scale: 0.75 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: -35, scale: 0.75 }}
            transition={{ duration: 0.22 }}
            className="flex items-center justify-center"
          >
            <Sun className="h-[18px] w-[18px]" strokeWidth={1.85} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}
