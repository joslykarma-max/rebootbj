import type { Metadata } from 'next'
import Commande from '@/components/parcours/Commande'
import { BUDGETS, EXPERIENCES, type Experience } from '@/lib/demandes'

export const metadata: Metadata = {
  title: 'Commander mon Reboot',
  description: 'Racontez-nous votre envie : nous imaginons votre moment à part et revenons vers vous avec un devis.',
}

type Params = { experience?: string; envie?: string; budget?: string }

// Les pages des lieux peuvent préremplir la demande : `experience`, `envie` (les idées cochées
// sur leur carte) et `budget` (une des fourchettes de BUDGETS).
export default async function PageCommander({ searchParams }: { searchParams: Promise<Params> }) {
  const { experience, envie, budget } = await searchParams
  const initiale = experience && experience in EXPERIENCES ? (experience as Experience) : undefined
  const budgetInitial = BUDGETS.find((b) => b === budget)
  return (
    <Commande
      key={initiale ?? 'libre'}
      experienceInitiale={initiale}
      envieInitiale={envie?.slice(0, 400)}
      budgetInitial={budgetInitial}
    />
  )
}
