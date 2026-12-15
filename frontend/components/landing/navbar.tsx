'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Menu, X } from 'lucide-react'
import { RetinovaLogo } from '@/components/retinova-logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { getStoredToken, USER_KEY, type User } from '@/lib/api'

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'DR Classification', href: '#dr-classification' },
  { label: 'Contact', href: '#contact' },
]

export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signedInUser, setSignedInUser] = useState<User | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    try {
      const token = getStoredToken()
      const rawUser = sessionStorage.getItem(USER_KEY)
      if (token && rawUser) {
        setSignedInUser(JSON.parse(rawUser))
      }
    } catch {
      // ignore storage errors
    }

    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-background/90 backdrop-blur-xl border-b border-border shadow-sm'
          : 'bg-background/70 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <RetinovaLogo href="#home" showTagline />

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-8"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#75858B] dark:text-[#A9C2C9] hover:text-[#123F46] dark:hover:text-[#DDF3EA] transition-colors relative py-1 after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-[#36A69A] after:transition-all hover:after:w-full"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />

          <Link
            href={signedInUser ? '/dashboard' : '/login'}
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#123F46] dark:bg-[#36A69A] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#0D222B] shadow-sm hover:bg-[#142D3A] dark:hover:bg-[#42B9AC] transition-all hover:-translate-y-0.5"
          >
            {signedInUser ? 'Dashboard' : 'Get Started'}
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden overflow-hidden border-t border-border bg-card/95 backdrop-blur-xl"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 sm:px-6">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-foreground hover:bg-[#DDF3EA]/60 dark:hover:bg-[#123F46] transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <Link
                href={signedInUser ? '/dashboard' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#123F46] dark:bg-[#36A69A] px-5 py-3 text-sm font-semibold text-white dark:text-[#0D222B]"
              >
                {signedInUser ? 'Open Clinical Dashboard' : 'Get Started'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
