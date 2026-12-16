import type { Metadata } from 'next'
import Cadeau from '@/components/parcours/Cadeau'

export const metadata: Metadata = {
  title: 'Offrir un Reboot',
  description: 'Offrez un moment à part à Cotonou : un soir à deux, quelques heures au fil de l’eau, ou un moment à composer ensemble.',
}

export default function PageOffrir() {
  return <Cadeau />
}
