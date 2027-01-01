'use client'

// Les six lieux de la Maison. Le visiteur avance de lieu en lieu.
// Le texte de chaque lieu (titre, phrase, bouton) est une pancarte plantée dans le décor :
// pendant la marche, le personnage dépasse celle du départ, qui sort de l'écran au rythme
// du décor, et celle du lieu suivant arrive de l'autre côté.
// Chaque lieu a sa couleur de fond (--fond) ; pendant la marche, elle passe progressivement
// de celle du départ à celle de l'arrivée.

import Link from 'next/link'
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { preload } from 'react-dom'
import { creerBalade, type Balade } from '@/lib/balade'
import { fondA, LIEUX, ONGLETS } from '@/lib/lieux'
import { OFFRES } from '@/lib/offres'
import { Logo } from './Logo'
import s from './Lieux.module.css'

export default function Lieux() {
  // Les poses du personnage (la plus grosse image de la marche) : annoncées dans l'en-tête
  // de la page, elles se téléchargent dès son arrivée, sans attendre le JavaScript.
  preload('/balade/marche.webp', { as: 'image' })
  const [courant, setCourant] = useState(0)
  // Pendant une marche : [lieu de départ, lieu d'arrivée].
  const [trajet, setTrajet] = useState<[number, number] | null>(null)
  const enMarche = trajet !== null
  const courantRef = useRef(0)
  const destination = useRef<number | null>(null)
  const toile = useRef<HTMLCanvasElement>(null)
  const balade = useRef<Balade | null>(null)
  const menu = useRef<HTMLDialogElement>(null)
  const indice = useRef<HTMLSpanElement>(null)
  const pancartes = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLElement>(null)

  // Décale chaque pancarte comme le décor de son lieu et fait glisser la couleur de fond
  // (appelé à chaque image de la marche).
  function suivre(position: number, pas: number) {
    page.current?.style.setProperty('--fond', fondA(position))
    pancartes.current?.querySelectorAll<HTMLElement>('[data-lieu]').forEach((el) => {
      el.style.transform = `translate3d(${((Number(el.dataset.lieu) - position) * pas).toFixed(1)}px, 0, 0)`
      el.style.visibility = 'visible'
    })
  }

  // Arrivée (ou marche passée) : la pancarte du lieu reprend sa place, avant l'affichage.
  useLayoutEffect(() => {
    if (trajet) return
    page.current?.style.setProperty('--fond', LIEUX[courantRef.current].fond)
    pancartes.current?.querySelectorAll<HTMLElement>('[data-lieu]').forEach((el) => {
      el.style.transform = ''
      el.style.visibility = ''
    })
  }, [trajet])

  function montrer(i: number, fondu = false) {
    destination.current = null
    if (fondu) balade.current?.estomper()
    else balade.current?.arreter()
    courantRef.current = i
    setCourant(i)
    setTrajet(null)
    history.replaceState(null, '', i ? `#${LIEUX[i].slug}` : location.pathname)
    if (i < LIEUX.length - 1) new Image().src = `/lieux/${i + 1}.webp`
  }

  function aller(i: number) {
    if (i < 0 || i >= LIEUX.length || i === courantRef.current || destination.current !== null) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !balade.current) {
      montrer(i)
      return
    }
    // Pour un lieu éloigné (depuis le menu), on ne marche que la dernière étape.
    const sens = Math.sign(i - courantRef.current)
    const depart = Math.abs(i - courantRef.current) > 1 ? i - sens : courantRef.current
    destination.current = i
    setTrajet([depart, i])
    balade.current.demarrer(depart, i, () => montrer(i, true), suivre)
  }

  function passerLaMarche() {
    if (destination.current !== null) montrer(destination.current, true)
  }

  useEffect(() => {
    if (toile.current) balade.current = creerBalade(toile.current)
    // Lien direct vers un lieu : /lieux#cadeau
    const depuisAdresse = () => {
      const i = LIEUX.findIndex((l) => `#${l.slug}` === location.hash)
      if (i >= 0 && i !== courantRef.current) montrer(i)
      return i
    }
    if (depuisAdresse() <= 0) new Image().src = '/lieux/1.webp'
    addEventListener('hashchange', depuisAdresse)

    const clavier = (e: KeyboardEvent) => {
      if (menu.current?.open || (e.target as HTMLElement).closest('input, textarea')) return
      if (e.key === 'ArrowRight') aller(courantRef.current + 1)
      if (e.key === 'ArrowLeft') aller(courantRef.current - 1)
    }
    addEventListener('keydown', clavier)
    return () => {
      removeEventListener('keydown', clavier)
      removeEventListener('hashchange', depuisAdresse)
      balade.current?.arreter()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const lieu = LIEUX[courant]
  const dernier = LIEUX.length - 1
  const inviter = (i: number) => OFFRES[LIEUX[i].slug]?.invitation ?? 'Découvrir ce lieu'
  const invitation = inviter(courant)

  // L'indice « Voir le détail » suit le pointeur sur le décor.
  function suivrePointeur(e: React.MouseEvent<HTMLAnchorElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    indice.current?.style.setProperty('--x', `${e.clientX - r.left}px`)
    indice.current?.style.setProperty('--y', `${e.clientY - r.top}px`)
    // Près du bord droit, l'indice passe à gauche du pointeur.
    indice.current?.classList.toggle(s.indiceGauche, e.clientX - r.left > r.width - 300)
  }

  return (
    <main ref={page} className={s.page} style={{ '--fond': lieu.fond } as CSSProperties}>
      <div className={s.cadre}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={s.scene} src={`/lieux/${courant}.webp`} alt={lieu.decor} />
        <canvas ref={toile} className={s.toile} hidden aria-hidden="true" />
        {/* Tout le décor mène au détail du lieu. Doublé par le lien texte, accessible au clavier. */}
        {!enMarche && (
          <Link
            href={`/lieux/${lieu.slug}`}
            className={s.lienScene}
            tabIndex={-1}
            aria-hidden="true"
            onMouseMove={suivrePointeur}
          >
            <span ref={indice} className={s.indice}>
              {invitation}
            </span>
          </Link>
        )}
      </div>
      {/* Le voile reste pendant la marche : les pancartes restent lisibles sur le décor. */}
      <div className={s.voile} />

      <header className={s.entete} hidden={enMarche}>
        <Link href="/" aria-label="Reboot, revivre l’ouverture" className={s.marque}>
          <Logo />
        </Link>
        <button className={s.menuBouton} onClick={() => menu.current?.showModal()}>
          Menu
        </button>
      </header>

      {/* Une pancarte au repos, deux pendant la marche (départ et arrivée). Chacune garde sa
          clé d'un état à l'autre : celle du lieu d'arrivée reste en place, sans réapparaître.
          Celle d'arrivée est cachée jusqu'à ce que la marche la place. */}
      <div ref={pancartes} className={s.pancartes}>
        {(trajet ?? [courant]).map((i) => {
          const l = LIEUX[i]
          return (
            <div
              key={i}
              data-lieu={i}
              className={`${s.pancarte} ${trajet && i === trajet[1] ? s.enAttente : ''}`}
              inert={enMarche}
            >
              <section className={s.texte} aria-live="polite">
                {l.surtitre && <p className={s.surtitre}>{l.surtitre}</p>}
                <h1>{l.titre}</h1>
                <p className={s.phrase}>{l.texte}</p>
                {typeof l.vers === 'number' ? (
                  <button className="bouton bouton-clair" onClick={() => aller(l.vers as number)}>
                    {l.action}
                  </button>
                ) : (
                  <Link className="bouton bouton-clair" href={l.vers}>
                    {l.action}
                  </Link>
                )}
                <Link className={s.lienDetail} href={`/lieux/${l.slug}`}>
                  {inviter(i)}
                </Link>
              </section>
            </div>
          )
        })}
      </div>

      <footer className={s.pied} hidden={enMarche}>
        <button onClick={() => aller(courant - 1)} disabled={courant === 0} aria-label="Lieu précédent">
          <span aria-hidden="true">
            ← <span className={s.libelle}>Lieu précédent</span>
          </span>
        </button>
        <ol className={s.points}>
          {LIEUX.map((l, i) => (
            <li key={l.slug}>
              <button
                className={i === courant ? s.actif : undefined}
                aria-label={l.titre}
                aria-current={i === courant ? 'step' : undefined}
                onClick={() => aller(i)}
              />
            </li>
          ))}
        </ol>
        <button onClick={() => aller(courant + 1)} disabled={courant === dernier} aria-label="Lieu suivant">
          <span aria-hidden="true">
            <span className={s.libelle}>Lieu suivant</span> →
          </span>
        </button>
      </footer>

      {enMarche && (
        <button className={s.passerMarche} onClick={passerLaMarche}>
          Passer la marche
        </button>
      )}

      <dialog ref={menu} className={s.menu} onClick={(e) => e.target === menu.current && menu.current?.close()}>
        <div className={s.menuCorps}>
          <p className={s.menuTitre}>La Maison</p>
          <nav aria-label="Les lieux">
            <ul>
              {ONGLETS.map((o) => (
                <li key={o.titre}>
                  <button
                    onClick={() => {
                      menu.current?.close()
                      aller(o.lieu)
                    }}
                  >
                    {o.titre}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div className={s.menuPied}>
            <Link href="/">Revivre l’ouverture</Link>
            <Link href="/contact">Nous écrire</Link>
          </div>
          <button className={s.fermer} onClick={() => menu.current?.close()}>
            Fermer
          </button>
        </div>
      </dialog>
    </main>
  )
}
