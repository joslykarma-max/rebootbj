import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Recit, type CarteVue } from '@/components/detail/Recit'
import { LIEUX } from '@/lib/lieux'
import { EDITION, OFFRES } from '@/lib/offres'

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
  const offre = OFFRES[slug]
  if (i < 0 || !offre) notFound()

  const lieu = LIEUX[i]
  const suivant = LIEUX[i + 1] ?? LIEUX[0]

  // La carte de fin, avec les liens et l'édition résolus ici (le composant reste léger).
  const carte: CarteVue = {
    ...offre.recit.carte,
    contenu: offre.recit.carte.contenu.map((c) => {
      if (c.type === 'liens')
        return {
          type: 'liens',
          aide: c.aide,
          liens: c.slugs.map((s) => {
            const k = LIEUX.findIndex((l) => l.slug === s)
            return { titre: LIEUX[k].titre, texte: LIEUX[k].texte, image: `/lieux/${k}.webp`, href: `/lieux/${s}` }
          }),
        }
      if (c.type === 'edition') return { type: 'edition', edition: EDITION }
      return c
    }),
  }

  return (
    <Recit
      titre={lieu.titre}
      surtitre={lieu.surtitre}
      phrase={lieu.texte}
      image={`/lieux/${i}.webp`}
      decor={lieu.decor}
      retour={i ? `/lieux#${lieu.slug}` : '/lieux'}
      recit={offre.recit}
      carte={carte}
      faq={offre.faq ?? []}
      reperes={offre.reperes}
      action={offre.action}
      secondaire={offre.actionSecondaire}
      suivant={{ titre: suivant.titre, href: `/lieux/${suivant.slug}`, boucle: i + 1 >= LIEUX.length }}
    />
  )
}
