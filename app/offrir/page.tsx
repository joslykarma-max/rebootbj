import type { Metadata } from 'next'
import Cadeau from '@/components/parcours/Cadeau'
import { EXPERIENCES, type Experience } from '@/lib/demandes'

export const metadata: Metadata = {
  title: 'Offrir un Reboot',
  description: 'Offrez un moment à part à Cotonou : un soir à deux, quelques heures au fil de l’eau, ou un moment à composer ensemble.',
}

// `?experience=soir-a-deux` présélectionne le moment à offrir (liens « L’offrir » des pages détail).
export default async function PageOffrir({ searchParams }: { searchParams: Promise<{ experience?: string }> }) {
  const { experience } = await searchParams
  const initiale = experience && experience in EXPERIENCES ? (experience as Experience) : undefined
  return <Cadeau key={initiale ?? 'libre'} experienceInitiale={initiale} />
}
