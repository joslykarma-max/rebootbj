import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import LieuDetail from '@/components/detail/LieuDetail'
import { LIEUX } from '@/lib/lieux'
import { OFFRES } from '@/lib/offres'

// Une page détail par lieu : /lieux/maison, /lieux/soir-a-deux, etc.
// Générées à la compilation ; toute autre adresse renvoie la page introuvable.
export const dynamicParams = false

export function generateStaticParams() {
  return LIEUX.filter((l) => OFFRES[l.slug]).map((l) => ({ slug: l.slug }))
}

type Props = { params: Promise<{ slug: string }> }

/** Première phrase de l'accroche, pour la description des moteurs de recherche. */
function resume(texte: string) {
  const fin = texte.indexOf('. ')
  return fin > 0 && fin < 180 ? texte.slice(0, fin + 1) : texte.slice(0, 160)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const i = LIEUX.findIndex((l) => l.slug === slug)
  if (i < 0) return {}
  const lieu = LIEUX[i]
  const description = `${lieu.texte} ${resume(OFFRES[slug].accroche)}`
  return {
    title: lieu.titre,
    description,
    alternates: { canonical: `/lieux/${slug}` },
    // Next remplace l'objet openGraph du layout en entier : on reprend type, langue et nom du site.
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      siteName: 'Reboot',
      title: `${lieu.titre} · Reboot`,
      description,
      url: `/lieux/${slug}`,
      images: [{ url: `/lieux/partage/${i}.jpg`, width: 1200, height: 630, alt: lieu.decor }],
    },
  }
}

export default async function PageLieu({ params }: Props) {
  const { slug } = await params
  const i = LIEUX.findIndex((l) => l.slug === slug)
  if (i < 0 || !OFFRES[slug]) notFound()
  return <LieuDetail index={i} />
}
