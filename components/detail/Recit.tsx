'use client'

// Une expérience qu'on traverse au lieu de la lire : l'ouverture, un écran par moment du soir,
// puis la carte à composer. On avance en touchant, en glissant, à la molette ou au clavier ;
// le fil du bas montre l'heure, et le ciel de la page fonce à mesure que la soirée avance.
// Tous les écrans sont dans la page (lisibles par les moteurs de recherche) ;
// seul l'écran courant est actif, les autres sont inertes.

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type TouchEvent, type WheelEvent } from 'react'
import type { Lien, Recit as DonneesRecit, Repere } from '@/lib/offres'
import { Logo } from '../Logo'
import s from './Recit.module.css'

export type RecitProps = {
  titre: string
  surtitre?: string
  phrase: string
  /** Photo du lieu et sa description, pour l'ouverture. */
  image: string
  decor: string
  retour: string
  recit: DonneesRecit
  idees: { aide?: string; items: readonly string[] } | null
  faq: { q: string; r: string }[]
  reperes: Repere[]
  action: Lien
  secondaire?: Lien
  suivant?: { titre: string; href: string }
}

/** Délai entre deux pas à la molette : un seul geste du pavé tactile ne saute pas trois écrans. */
const PAUSE_MOLETTE = 850

export function Recit(p: RecitProps) {
  const { recit } = p
  const total = recit.scenes.length + 2
  const [n, setN] = useState(0)
  const [choisies, setChoisies] = useState<string[]>([])
  const ecrans = useRef<(HTMLElement | null)[]>([])
  const enPause = useRef(0)
  const depart = useRef<{ x: number; y: number } | null>(null)

  const aller = useCallback((k: number) => setN(Math.max(0, Math.min(total - 1, k))), [total])

  const reperesFil = [recit.debut, ...recit.scenes.map((sc) => sc.heure), recit.fin]
  const nomsFil = ['Ouverture', ...recit.scenes.map((sc) => `${sc.heure}, ${sc.moment}`), recit.carte.titre]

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

  const lienAction = choisies.length
    ? `${p.action.href}${p.action.href.includes('?') ? '&' : '?'}envie=${encodeURIComponent(choisies.join(', '))}`
    : p.action.href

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
                Commencer la soirée <span aria-hidden="true">→</span>
              </button>
              <button type="button" className={s.lienClair} onClick={() => aller(total - 1)}>
                Aller à la carte du soir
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
                <span className={s.prepareTitre}>Nous préparons · {sc.prepare.titre}</span>
                {sc.prepare.texte}
              </p>
            </div>
            <Arche src={sc.image} alt={sc.alt} />
          </section>
        ))}

        <section {...ecran(total - 1)} aria-label={recit.carte.titre}>
          <div className={`${s.texte} ${s.texteCarte}`}>
            <p className={s.heure}>{recit.fin}</p>
            <h2 tabIndex={-1}>Votre soirée, à composer</h2>
            {recit.carte.note && <p className={s.note}>{recit.carte.note}</p>}
          </div>

          <div className={s.carte}>
            <p className={s.carteTitre}>{recit.carte.titre}</p>
            <p className={s.carteReperes}>{p.reperes.map((r) => r.valeur).join(' · ')}</p>

            {p.idees && (
              <fieldset className={s.idees}>
                <legend>{p.idees.aide ?? 'Ce qui vous ressemble'}</legend>
                <ul>
                  {p.idees.items.map((idee) => {
                    const oui = choisies.includes(idee)
                    return (
                      <li key={idee}>
                        <button type="button" aria-pressed={oui} className={s.idee} onClick={() => basculer(idee)}>
                          <span className={s.case} aria-hidden="true" />
                          {idee}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </fieldset>
            )}

            <div className={s.carteActions}>
              <Link className={`bouton ${s.boutonFlamme}`} href={lienAction}>
                {p.action.libelle}
              </Link>
              {p.secondaire && (
                <Link className={s.lienSombre} href={p.secondaire.href}>
                  {p.secondaire.libelle}
                </Link>
              )}
            </div>
            <p className={s.carteAide} aria-live="polite">
              {choisies.length
                ? `${choisies.length} idée${choisies.length > 1 ? 's' : ''} reprise${choisies.length > 1 ? 's' : ''} dans votre demande.`
                : 'Cochez des idées\u00a0: elles seront reprises dans votre demande.'}
            </p>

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
              Lieu suivant&nbsp;: {p.suivant.titre} <span aria-hidden="true">→</span>
            </Link>
          )}
        </section>
      </main>

      <nav className={s.fil} aria-label="Le fil du soir">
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
