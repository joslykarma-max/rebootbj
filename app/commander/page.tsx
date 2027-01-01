import type { Metadata } from 'next'
import Commande from '@/components/parcours/Commande'
import { EXPERIENCES, type Experience } from '@/lib/demandes'

export const metadata: Metadata = {
  title: 'Commander mon Reboot',
  description: 'Racontez-nous votre envie : nous imaginons votre moment à part et revenons vers vous avec un devis.',
}

export default async function PageCommander({ searchParams }: { searchParams: Promise<{ experience?: string; envie?: string }> }) {
  const { experience, envie } = await searchParams
  const initiale = experience && experience in EXPERIENCES ? (experience as Experience) : undefined
  // `envie` : les idées cochées sur la carte d'une expérience, reprises dans le premier champ.
  return <Commande key={initiale ?? 'libre'} experienceInitiale={initiale} envieInitiale={envie?.slice(0, 400)} />
}
