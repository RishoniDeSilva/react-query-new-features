'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  { href: '/compare', label: 'Compare' },
  { href: '/orders', label: 'Orders' },
  { href: '/errors', label: 'Error lab' },
] as const

export function SiteHeader() {
  const pathname = usePathname()

  return (
    <header className="site-header">
      <Link href="/" className="site-name">
        React Query in practice
      </Link>
      <nav aria-label="Main">
        {LINKS.map(link => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
          return (
            <Link
              key={link.href}
              href={link.href}
              className="site-link"
              aria-current={active ? 'page' : undefined}
            >
              {link.label}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
