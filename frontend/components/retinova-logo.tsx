'use client'

import Link from 'next/link'

export function RetinovaLogo({
  inverse = false,
  href = '/',
  showTagline = false,
}: {
  inverse?: boolean
  href?: string
  showTagline?: boolean
}) {
  const content = (
    <span className="inline-flex items-center gap-3 group">
      <span
        className={`relative flex h-10 w-10 items-center justify-center rounded-2xl border transition-all duration-300 ${
          inverse
            ? 'border-[#36A69A]/40 bg-[#36A69A]/15 text-[#DDF3EA]'
            : 'border-[#123F46]/15 dark:border-[#36A69A]/35 bg-[#DDF3EA]/70 dark:bg-[#123F46] text-[#123F46] dark:text-[#DDF3EA]'
        } group-hover:scale-[1.03]`}
      >
        {/* Eye-inspired precision retinal emblem */}
        <svg
          viewBox="0 0 32 32"
          className="h-5 w-5"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3.5 16C6.5 10.6 11 8 16 8C21 8 25.5 10.6 28.5 16C25.5 21.4 21 24 16 24C11 24 6.5 21.4 3.5 16Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="16"
            cy="16"
            r="4.2"
            stroke="#36A69A"
            strokeWidth="1.9"
          />
          <circle cx="16" cy="16" r="1.5" fill="#36A69A" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[19px] font-extrabold tracking-[0.06em] ${
            inverse ? 'text-white' : 'text-[#123F46] dark:text-white'
          }`}
        >
          RETI<span className="text-[#36A69A]">NOVA</span>
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[10px] font-medium tracking-[0.08em] uppercase ${
              inverse ? 'text-[#DDF3EA]/75' : 'text-[#75858B] dark:text-[#9BB4BC]'
            }`}
          >
            Retinal AI Screening
          </span>
        )}
      </span>
    </span>
  )

  if (!href) return content
  return (
    <Link href={href} className="inline-flex items-center focus-visible:outline-none">
      {content}
    </Link>
  )
}
