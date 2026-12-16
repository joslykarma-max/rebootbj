import type { Metadata } from 'next'
import Groupe from '@/components/parcours/Groupe'

export const metadata: Metadata = {
  title: 'Les Reboot de groupe',
  description: 'Une place à table, même si vous venez seul. Soyez prévenu de la prochaine grande table Reboot à Cotonou.',
}

export default function PageGroupe() {
  return <Groupe />
}
