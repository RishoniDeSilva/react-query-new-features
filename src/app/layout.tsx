import type { Metadata } from 'next'
import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google'
import { Providers } from './Providers'
import { SiteHeader } from '@/components/SiteHeader'
import { NetworkDock } from '@/components/NetworkDock/NetworkDock'
import './globals.css'

const sans = IBM_Plex_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})

const mono = IBM_Plex_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500'],
})

export const metadata: Metadata = {
  title: 'React Query in practice',
  description:
    'A small orders tool that shows how to use TanStack Query in a Next.js app: caching, server prefetch, retries, optimistic updates and honest error states.',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <Providers>
          <SiteHeader />
          <main className="page">{children}</main>
          <NetworkDock />
        </Providers>
      </body>
    </html>
  )
}
