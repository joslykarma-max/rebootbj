import type { Metadata } from 'next'
import Commande from '@/components/parcours/Commande'
import { EXPERIENCES, type Experience } from '@/lib/demandes'

export const metadata: Metadata = {
  title: 'Commander mon Reboot',
  description: 'Racontez-nous votre envie : nous imaginons votre moment à part à Cotonou et revenons vers vous avec un devis.',
}

export default async function PageCommander({ searchParams }: { searchParams: Promise<{ experience?: string }> }) {
  const { experience } = await searchParams
  const initiale = experience && experience in EXPERIENCES ? (experience as Experience) : undefined
  return <Commande key={initiale ?? 'libre'} experienceInitiale={initiale} />
}
