import type { Metadata } from 'next'
import Lieux from '@/components/Lieux'

export const metadata: Metadata = {
  title: 'La Maison',
  description:
    'Six lieux pour imaginer votre moment à part à Cotonou : un soir à deux, au fil de l’eau, l’atelier sur mesure, la grande table et le cadeau.',
}

export default function PageLieux() {
  return <Lieux />
}
