// La page détail d'un lieu : le décor en grand, ce que l'offre comprend,
// puis l'action adaptée (commander, offrir, être prévenu) et les lieux voisins.
// Composant serveur : seule la barre d'action du bas a besoin du navigateur.

import type { CSSProperties } from 'react'
import Link from 'next/link'
import { LIEUX } from '@/lib/lieux'
import { EDITION, OFFRES, type Bloc, type Lien } from '@/lib/offres'
import { Logo } from '../Logo'
import { BarreAction } from './BarreAction'
import s from './Detail.module.css'

const LARGEUR = 1344
const HAUTEUR = 752

export default function LieuDetail({ index }: { index: number }) {
  const lieu = LIEUX[index]
  const offre = OFFRES[lieu.slug]
  const precedent = LIEUX[index - 1]
  const suivant = LIEUX[index + 1]
  const retour = index ? `/lieux#${lieu.slug}` : '/lieux'

  return (
    <div className={s.page} style={{ '--fond': lieu.fond } as CSSProperties}>
      <header className={s.entete}>
        <Link href="/lieux" className={s.marque} aria-label="Reboot, retour à la Maison">
          <Logo />
        </Link>
        <Link href={retour} className={s.retour}>
          <span aria-hidden="true">←</span> Revenir au lieu
        </Link>
      </header>

      <main>
        <section className={s.hero} id="detail-haut">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={s.heroImage}
            src={`/lieux/${index}.webp`}
            alt={lieu.decor}
            width={LARGEUR}
            height={HAUTEUR}
            fetchPriority="high"
          />
          <div className={s.heroVoile} />
          <div className={s.heroTexte}>
            {lieu.surtitre && <p className={s.surtitre}>{lieu.surtitre}</p>}
            <h1>{lieu.titre}</h1>
            <p className={s.phrase}>{lieu.texte}</p>
            <Actions action={offre.action} secondaire={offre.actionSecondaire} clair />
          </div>
        </section>

        <section className={s.intro} aria-label="En bref">
          <p className={s.accroche}>{offre.accroche}</p>
          <dl className={s.reperes}>
            {offre.reperes.map((r) => (
              <div key={r.libelle}>
                <dt>{r.libelle}</dt>
                <dd>{r.valeur}</dd>
              </div>
            ))}
          </dl>
        </section>

        {offre.blocs.map((b, i) => (
          <VueBloc key={i} bloc={b} action={offre.action} />
        ))}

        <section className={s.fin} id="detail-fin">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={s.finImage} src={`/lieux/${index}.webp`} alt="" width={LARGEUR} height={HAUTEUR} loading="lazy" />
          <div className={s.finTexte}>
            {lieu.surtitre && <p className={s.surtitre}>{lieu.surtitre}</p>}
            <h2>{lieu.texte}</h2>
            <Actions action={offre.action} secondaire={offre.actionSecondaire} clair />
          </div>
        </section>

        <nav className={s.voisins} aria-label="Les autres lieux">
          {precedent ? <Voisin index={index - 1} sens="precedent" /> : <span />}
          {suivant ? <Voisin index={index + 1} sens="suivant" /> : <Voisin index={0} sens="suivant" boucle />}
        </nav>
      </main>

      <footer className={s.pied}>
        <Logo taille={34} />
        <ul>
          <li>
            <Link href="/lieux">Les lieux</Link>
          </li>
          <li>
            <Link href="/contact">Nous écrire</Link>
          </li>
          <li>
            <Link href="/">Revivre l’ouverture</Link>
          </li>
        </ul>
        <p>Cotonou, Bénin</p>
      </footer>

      <BarreAction titre={lieu.titre} action={offre.action} />
    </div>
  )
}

function Actions({ action, secondaire, clair }: { action: Lien; secondaire?: Lien; clair?: boolean }) {
  return (
    <div className={s.actions}>
      <Link className="bouton" href={action.href}>
        {action.libelle}
      </Link>
      {secondaire && (
        <Link className={clair ? s.lienClair : 'lien'} href={secondaire.href}>
          {secondaire.libelle}
        </Link>
      )}
    </div>
  )
}

function VueBloc({ bloc, action }: { bloc: Bloc; action: Lien }) {
  switch (bloc.type) {
    case 'inclus':
      return (
        <Section titre={bloc.titre}>
          <ul className={s.inclus}>
            {bloc.items.map((it) => (
              <li key={it.titre}>
                <h3>{it.titre}</h3>
                <p>{it.texte}</p>
              </li>
            ))}
          </ul>
        </Section>
      )

    case 'deroule':
      return (
        <Section titre={bloc.titre} note={bloc.note}>
          <ol className={s.deroule}>
            {bloc.etapes.map((e) => (
              <li key={e.moment}>
                <h3>{e.moment}</h3>
                <p>{e.texte}</p>
              </li>
            ))}
          </ol>
        </Section>
      )

    case 'etapes':
      return (
        <Section titre={bloc.titre} note={bloc.note}>
          <ol className={s.etapes}>
            {bloc.etapes.map((e, i) => (
              <li key={e.titre}>
                <span className={s.numero} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3>{e.titre}</h3>
                {e.texte && <p>{e.texte}</p>}
              </li>
            ))}
          </ol>
        </Section>
      )

    case 'pastilles':
      return (
        <Section titre={bloc.titre} aide={bloc.aide}>
          <ul className={s.pastilles}>
            {bloc.items.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Section>
      )

    case 'liste':
      return (
        <Section titre={bloc.titre}>
          <ul className={s.liste}>
            {bloc.items.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Section>
      )

    case 'lieux':
      return (
        <Section titre={bloc.titre} aide={bloc.aide}>
          <ul className={s.cartes}>
            {bloc.liens.map((l) => {
              const i = LIEUX.findIndex((x) => x.slug === l.slug)
              if (i < 0) return null
              const cible = LIEUX[i]
              return (
                <li key={l.slug}>
                  <Link href={l.href ?? `/lieux/${l.slug}`} className={s.carte}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/lieux/${i}.webp`} alt="" width={LARGEUR} height={HAUTEUR} loading="lazy" />
                    {cible.surtitre && <span className={s.carteSurtitre}>{cible.surtitre}</span>}
                    <span className={s.carteTitre}>{cible.titre}</span>
                    <span className={s.carteTexte}>{cible.texte}</span>
                    <span className={s.carteLien}>
                      {l.libelle ?? OFFRES[l.slug]?.invitation ?? 'Découvrir'} <span aria-hidden="true">→</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </Section>
      )

    case 'edition':
      return <Edition titre={bloc.titre} action={action} />

    case 'encart':
      return (
        <section className={s.encart}>
          {bloc.surtitre && <p className={s.surtitre}>{bloc.surtitre}</p>}
          <h2>{bloc.titre}</h2>
          <p>{bloc.texte}</p>
        </section>
      )

    case 'faq':
      return (
        <Section titre={bloc.titre}>
          <div className={s.faq}>
            {bloc.questions.map((q) => (
              <details key={q.q}>
                <summary>{q.q}</summary>
                <p>{q.r}</p>
              </details>
            ))}
          </div>
        </Section>
      )
  }
}

function Section({
  titre,
  aide,
  note,
  children,
}: {
  titre: string
  aide?: string
  note?: string
  children: React.ReactNode
}) {
  return (
    <section className={s.section}>
      <div className={s.sectionTete}>
        <h2>{titre}</h2>
        {aide && <p className={s.aide}>{aide}</p>}
      </div>
      <div className={s.sectionCorps}>
        {children}
        {note && <p className={s.note}>{note}</p>}
      </div>
    </section>
  )
}

/** La fiche de la prochaine grande table : thème, date, lieu, durée, prix, inclusions.
 *  Tant qu'aucune édition n'est annoncée (EDITION = null), un message simple remplace la fiche. */
function Edition({ titre, action }: { titre: string; action: Lien }) {
  const e = EDITION
  if (!e)
    return (
      <Section titre={titre} aide="Pas encore de date. Laissez un contact : vous serez prévenu en premier.">
        <div className={s.fiche}>
          <p className={s.ficheMessage}>La prochaine grande table n’est pas encore annoncée.</p>
          <p className={s.ficheDetail}>
            Le thème, la date, le lieu, le prix et ce qui est inclus seront publiés ici. Vous serez prévenu par WhatsApp,
            appel ou e-mail, comme vous le préférez.
          </p>
          <Link className="bouton" href={action.href}>
            {action.court ?? action.libelle}
          </Link>
        </div>
      </Section>
    )
  const champs: [string, string][] = [
    ['Thème', e.theme],
    ['Date', e.date],
    ['Lieu', e.lieu],
    ['Durée', e.duree],
    ['Prix', e.prix],
  ]
  return (
    <Section titre={titre} aide="Les places sont limitées : dites-nous que vous venez.">
      <div className={s.fiche}>
        <dl>
          {champs.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
          <div className={s.ficheLarge}>
            <dt>Inclus</dt>
            <dd>
              <ul>
                {e.inclusions.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
        <Link className="bouton" href={action.href}>
          Je veux ma place
        </Link>
      </div>
    </Section>
  )
}

function Voisin({ index, sens, boucle }: { index: number; sens: 'precedent' | 'suivant'; boucle?: boolean }) {
  const l = LIEUX[index]
  return (
    <Link href={`/lieux/${l.slug}`} className={`${s.voisin} ${sens === 'suivant' ? s.voisinSuivant : ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/lieux/${index}.webp`} alt="" width={LARGEUR} height={HAUTEUR} loading="lazy" />
      <span className={s.voisinSens}>
        {sens === 'precedent' ? '← Lieu précédent' : boucle ? 'Revenir au début →' : 'Lieu suivant →'}
      </span>
      <span className={s.voisinTitre}>{l.titre}</span>
    </Link>
  )
}
