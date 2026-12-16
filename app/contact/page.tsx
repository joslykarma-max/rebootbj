import type { Metadata } from 'next'
import Contact from '@/components/parcours/Contact'

export const metadata: Metadata = {
  title: 'Nous écrire',
  description: 'Une question, une idée ? Écrivez à la Maison Reboot.',
}

export default function PageContact() {
  return <Contact />
}
