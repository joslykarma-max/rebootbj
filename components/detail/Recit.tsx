'use client'

// Un lieu qu'on traverse au lieu de le lire : l'ouverture, un écran par moment,
// puis la carte à composer. On avance en touchant, en glissant, à la molette ou au clavier ;
// le fil du bas montre où l'on en est, et le ciel de la page change à chaque moment.
// Tous les écrans sont dans la page (lisibles par les moteurs de recherche) ;
// seul l'écran courant est actif, les autres sont inertes.

import Link from 'next/link'
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type TouchEvent, type WheelEvent } from 'react'
import type { ContenuCarte, EDITION, Lien, Recit as DonneesRecit, Repere } from '@/lib/offres'
import { Logo } from '../Logo'
import s from './Recit.module.css'

/** La carte de fin, telle que la page la prépare : liens et édition déjà résolus. */
export type ContenuVue =
  | Exclude<ContenuCarte, { type: 'liens' } | { type: 'edition' }>
  | { type: 'liens'; aide: string; liens: { titre: string; texte: string; image: string; href: string }[] }
  | { type: 'edition'; edition: typeof EDITION }
export type CarteVue = { titre: string; accroche: string; note?: string; contenu: ContenuVue[] }

export type RecitProps = {
  titre: string
  surtitre?: string
  phrase: string
  /** Photo du lieu et sa description, pour l'ouverture. */
  image: string
  decor: string
  retour: string
  recit: DonneesRecit
  carte: CarteVue
  faq: { q: string; r: string }[]
  reperes: Repere[]
  action: Lien
  secondaire?: Lien
  suivant?: { titre: string; href: string; boucle?: boolean }
}

/** Délai entre deux pas à la molette : un seul geste du pavé tactile ne saute pas trois écrans. */
const PAUSE_MOLETTE = 850

export function Recit(p: RecitProps) {
  const { recit, carte } = p
  const total = recit.scenes.length + 2
  const [n, setN] = useState(0)
  const [choisies, setChoisies] = useState<string[]>([])
  const [choix, setChoix] = useState<Record<string, string>>({})
  const ecrans = useRef<(HTMLElement | null)[]>([])
  const enPause = useRef(0)
  const depart = useRef<{ x: number; y: number } | null>(null)

  const aller = useCallback((k: number) => setN(Math.max(0, Math.min(total - 1, k))), [total])

  const reperesFil = [recit.debut, ...recit.scenes.map((sc) => sc.repere), recit.fin]
  const nomsFil = [p.titre, ...recit.scenes.map((sc) => `${sc.heure}, ${sc.moment}`), carte.titre]

  // Un écran qui défile lui-même (la carte, sur un petit téléphone) garde le geste
  // tant qu'il n'est pas arrivé au bout.
  const peutDefiler = (sens: 1 | -1) => {
    const e = ecrans.current[n]
    if (!e) return false
    return sens > 0 ? e.scrollTop + e.clientHeight < e.scrollHeight - 2 : e.scrollTop > 2
  }

  useEffect(() => {
    const clavier = (ev: KeyboardEvent) => {
      const cible = ev.target as HTMLElement
      if (ev.altKey || ev.ctrlKey || ev.metaKey || cible.closest('input, textarea, select, summary')) return
      const avant = ['ArrowRight', 'ArrowDown', 'PageDown'].includes(ev.key) || (ev.key === ' ' && cible === document.body)
      const arriere = ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(ev.key)
      if (avant) aller(n + 1)
      else if (arriere) aller(n - 1)
      else if (ev.key === 'Home') aller(0)
      else if (ev.key === 'End') aller(total - 1)
      else return
      ev.preventDefault()
    }
    window.addEventListener('keydown', clavier)
    return () => window.removeEventListener('keydown', clavier)
  }, [n, total, aller])

  const molette = (ev: WheelEvent) => {
    if (Math.abs(ev.deltaY) < 12 || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return
    const sens = ev.deltaY > 0 ? 1 : -1
    if (peutDefiler(sens)) return
    const maintenant = performance.now()
    if (maintenant < enPause.current) return
    enPause.current = maintenant + PAUSE_MOLETTE
    aller(n + sens)
  }

  const toucher = (ev: TouchEvent) => {
    const t = ev.touches[0]
    depart.current = { x: t.clientX, y: t.clientY }
  }
  const lacher = (ev: TouchEvent) => {
    const d = depart.current
    depart.current = null
    if (!d) return
    const t = ev.changedTouches[0]
    const dx = t.clientX - d.x
    const dy = t.clientY - d.y
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) aller(n + (dx < 0 ? 1 : -1))
    else if (Math.abs(dy) > 70 && Math.abs(dy) > Math.abs(dx) * 1.2) {
      const sens = dy < 0 ? 1 : -1
      if (!peutDefiler(sens)) aller(n + sens)
    }
  }

  // Le focus ne reste jamais dans un écran devenu inerte : il passe au titre du nouvel écran.
  useEffect(() => {
    const actif = document.activeElement
    const ecran = ecrans.current[n]
    if (ecran && actif && !ecran.contains(actif) && actif.closest('[data-ecran]')) {
      ecran.querySelector<HTMLElement>('h1, h2')?.focus({ preventScroll: true })
    }
  }, [n])

  const basculer = (idee: string) =>
    setChoisies((c) => (c.includes(idee) ? c.filter((x) => x !== idee) : [...c, idee]))

  // Ce qui a été coché ou choisi sur la carte suit dans le formulaire.
  const parametres = new URLSearchParams()
  if (choisies.length) parametres.set('envie', choisies.join(', '))
  for (const [cle, valeur] of Object.entries(choix)) parametres.set(cle, valeur)
  const suite = parametres.toString()
  const lienAction = suite ? `${p.action.href}${p.action.href.includes('?') ? '&' : '?'}${suite}` : p.action.href

  const avecCases = carte.contenu.some((c) => c.type === 'cases')
  const edition = carte.contenu.find((c) => c.type === 'edition')
  const libelleAction = edition && edition.type === 'edition' && edition.edition ? 'Je veux ma place' : p.action.libelle

  const ecran = (k: number) => ({
    ref: (e: HTMLElement | null) => {
      ecrans.current[k] = e
    },
    'data-ecran': k,
    className: `${s.ecran} ${k === n ? s.actif : ''} ${k < n ? s.passe : ''}`,
    inert: k !== n,
    'aria-hidden': k !== n,
  })

  return (
    <div
      className={s.page}
      style={{ '--ciel': recit.ciel[n] ?? recit.ciel[recit.ciel.length - 1], '--avance': n / (total - 1) } as CSSProperties}
      onWheel={molette}
      onTouchStart={toucher}
      onTouchEnd={lacher}
    >
      <header className={s.entete}>
        <Link href="/lieux" className={s.marque} aria-label="Reboot, retour à la Maison">
          <Logo />
        </Link>
        <Link href={p.retour} className={s.retour}>
          <span aria-hidden="true">←</span> Revenir au lieu
        </Link>
      </header>

      <main className={s.scenes}>
        <section {...ecran(0)} aria-label={p.titre}>
          <div className={s.texte}>
            {p.surtitre && <p className={s.surtitre}>{p.surtitre}</p>}
            <h1 tabIndex={-1}>{p.titre}</h1>
            <p className={s.phrase}>{p.phrase}</p>
            <div className={s.actions}>
              <button type="button" className={`bouton ${s.boutonFlamme}`} onClick={() => aller(1)}>
                {recit.commencer} <span aria-hidden="true">→</span>
              </button>
              <button type="button" className={s.lienClair} onClick={() => aller(total - 1)}>
                {recit.raccourci}
              </button>
            </div>
          </div>
          <Arche src={p.image} alt={p.decor} prioritaire paysage />
        </section>

        {recit.scenes.map((sc, i) => (
          <section key={sc.moment} {...ecran(i + 1)} aria-label={`${sc.heure}, ${sc.moment}`}>
            <div className={s.texte}>
              <p className={s.heure}>{sc.heure}</p>
              <h2 tabIndex={-1}>{sc.moment}</h2>
              <p className={s.phrase}>{sc.phrase}</p>
              <p className={s.prepare}>
                <span className={s.prepareTitre}>{sc.detail.titre}</span>
                {sc.detail.texte}
              </p>
            </div>
            <Arche src={sc.image} alt={sc.alt} />
          </section>
        ))}

        <section {...ecran(total - 1)} aria-label={carte.titre}>
          <div className={`${s.texte} ${s.texteCarte}`}>
            <p className={s.heure}>{recit.fin}</p>
            <h2 tabIndex={-1}>{carte.accroche}</h2>
            {carte.note && <p className={s.note}>{carte.note}</p>}
          </div>

          <div className={s.carte}>
            <p className={s.carteTitre}>{carte.titre}</p>
            <p className={s.carteReperes}>{p.reperes.map((r) => r.valeur).join(' · ')}</p>

            {carte.contenu.map((c, i) => (
              <Contenu
                key={i}
                contenu={c}
                choisies={choisies}
                basculer={basculer}
                choix={choix}
                choisir={(cle, valeur) => setChoix((v) => ({ ...v, [cle]: valeur }))}
              />
            ))}

            <div className={s.carteActions}>
              <Link className={`bouton ${s.boutonFlamme}`} href={lienAction}>
                {libelleAction}
              </Link>
              {p.secondaire && (
                <Link className={s.lienSombre} href={p.secondaire.href}>
                  {p.secondaire.libelle}
                </Link>
              )}
            </div>
            {avecCases && (
              <p className={s.carteAide} aria-live="polite">
                {choisies.length
                  ? `${choisies.length} idée${choisies.length > 1 ? 's' : ''} reprise${choisies.length > 1 ? 's' : ''} dans votre demande.`
                  : 'Cochez des idées\u00a0: elles seront reprises dans votre demande.'}
              </p>
            )}

            {p.faq.length > 0 && (
              <details className={s.faq}>
                <summary>Bon à savoir</summary>
                <dl>
                  {p.faq.map((f) => (
                    <div key={f.q}>
                      <dt>{f.q}</dt>
                      <dd>{f.r}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            )}
          </div>

          {p.suivant && (
            <Link className={s.suivant} href={p.suivant.href}>
              {p.suivant.boucle ? 'Revenir à' : 'Lieu suivant\u00a0:'} {p.suivant.titre} <span aria-hidden="true">→</span>
            </Link>
          )}
        </section>
      </main>

      <nav className={s.fil} aria-label="Où vous en êtes">
        <button type="button" className={s.fleche} onClick={() => aller(n - 1)} disabled={n === 0} aria-label="Moment précédent">
          ←
        </button>
        <div className={s.ligne}>
          <span className={s.flamme} aria-hidden="true" />
          <ol>
            {reperesFil.map((r, k) => (
              <li key={k}>
                <button
                  type="button"
                  className={`${s.arret} ${k === n ? s.arretActif : ''} ${k < n ? s.arretPasse : ''}`}
                  aria-current={k === n ? 'step' : undefined}
                  aria-label={nomsFil[k]}
                  onClick={() => aller(k)}
                >
                  <span className={s.point} aria-hidden="true" />
                  <span className={s.etiquette} aria-hidden="true">
                    {r}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <button
          type="button"
          className={s.fleche}
          onClick={() => aller(n + 1)}
          disabled={n === total - 1}
          aria-label="Moment suivant"
        >
          →
        </button>
      </nav>

      <p className="sr-only" aria-live="polite">
        {nomsFil[n]}
      </p>
    </div>
  )
}

/** Un élément de la carte de fin. */
function Contenu({
  contenu: c,
  choisies,
  basculer,
  choix,
  choisir,
}: {
  contenu: ContenuVue
  choisies: string[]
  basculer: (idee: string) => void
  choix: Record<string, string>
  choisir: (cle: string, valeur: string) => void
}) {
  const nom = useId()
  switch (c.type) {
    case 'cases':
      return (
        <fieldset className={s.idees}>
          <legend>{c.aide}</legend>
          <ul>
            {c.items.map((idee) => (
              <li key={idee}>
                <button type="button" aria-pressed={choisies.includes(idee)} className={s.idee} onClick={() => basculer(idee)}>
                  <span className={s.case} aria-hidden="true" />
                  {idee}
                </button>
              </li>
            ))}
          </ul>
        </fieldset>
      )

    case 'choix':
      return (
        <fieldset className={s.idees}>
          <legend>{c.aide}</legend>
          <div className={s.pastilles}>
            {c.options.map((o) => (
              <label key={o.valeur} className={s.pastille}>
                <input
                  type="radio"
                  name={nom}
                  value={o.valeur}
                  checked={choix[c.parametre] === o.valeur}
                  onChange={() => choisir(c.parametre, o.valeur)}
                />
                <span>{o.libelle}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )

    case 'liens':
      return (
        <div className={s.idees}>
          <p className={s.legende}>{c.aide}</p>
          <ul className={s.liens}>
            {c.liens.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={s.lienLieu}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={l.image} alt="" width={1344} height={752} loading="lazy" />
                  <span className={s.lienTexte}>
                    <span className={s.lienTitre}>{l.titre}</span>
                    <span className={s.lienPhrase}>{l.texte}</span>
                  </span>
                  <span className={s.lienFleche} aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )

    case 'liste':
      return (
        <div className={s.idees}>
          <p className={s.legende}>{c.titre}</p>
          <ul className={s.liste}>
            {c.items.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      )

    case 'edition': {
      const e = c.edition
      if (!e)
        return (
          <div className={s.edition}>
            <p className={s.editionDate}>À annoncer</p>
            <p>
              Le thème, la date, le lieu et le prix seront publiés ici. Laissez un contact&nbsp;: vous serez prévenu en
              premier, par WhatsApp, appel ou e-mail.
            </p>
          </div>
        )
      const champs: [string, string][] = [
        ['Thème', e.theme],
        ['Date', e.date],
        ['Lieu', e.lieu],
        ['Durée', e.duree],
        ['Prix', e.prix],
      ]
      return (
        <div className={s.edition}>
          <dl>
            {champs.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className={s.legende}>Inclus</p>
          <ul className={s.liste}>
            {e.inclusions.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      )
    }
  }
}

/** L'image dans une arche, comme les ouvertures de la Maison. */
function Arche({ src, alt, prioritaire, paysage }: { src: string; alt: string; prioritaire?: boolean; paysage?: boolean }) {
  return (
    <figure className={s.arche}>
      <div className={s.archeCadre}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          width={paysage ? 1344 : 900}
          height={paysage ? 752 : 1200}
          fetchPriority={prioritaire ? 'high' : 'low'}
          decoding="async"
        />
      </div>
    </figure>
  )
}
