import type { Metadata, Viewport } from 'next'
import { Figtree, Fraunces } from 'next/font/google'
import './globals.css'

const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['SOFT', 'opsz'],
  variable: '--font-fraunces',
  display: 'swap',
})

const figtree = Figtree({
  subsets: ['latin'],
  variable: '--font-figtree',
  display: 'swap',
})

const description =
  'À Cotonou, Reboot imagine des moments à part : un soir à deux, quelques heures au fil de l’eau, une grande table à partager, ou un moment à offrir.'

export const metadata: Metadata = {
  metadataBase: new URL('https://rebootbj.com'),
  title: {
    default: 'Reboot · Un moment à part, imaginé pour vous',
    template: '%s · Reboot',
  },
  description,
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    siteName: 'Reboot',
    title: 'Reboot · Un moment à part, imaginé pour vous',
    description,
    images: [{ url: '/og.jpg', width: 1198, height: 630, alt: 'La Maison Reboot à Cotonou' }],
  },
}

export const viewport: Viewport = {
  themeColor: '#f7f2ea',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${fraunces.variable} ${figtree.variable}`}>
      <body>{children}</body>
    </html>
  )
}
