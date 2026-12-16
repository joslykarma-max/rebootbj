'use client'

// Les six lieux de la Maison. Le visiteur avance de lieu en lieu :
// le texte s'efface, le personnage marche jusqu'au lieu suivant,
// puis le titre, la phrase et le bouton réapparaissent.

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { creerBalade, type Balade } from '@/lib/balade'
import { LIEUX, ONGLETS } from '@/lib/lieux'
import { Logo } from './Logo'
import s from './Lieux.module.css'

export default function Lieux() {
  const [courant, setCourant] = useState(0)
  const [enMarche, setEnMarche] = useState(false)
  const courantRef = useRef(0)
  const destination = useRef<number | null>(null)
  const toile = useRef<HTMLCanvasElement>(null)
  const balade = useRef<Balade | null>(null)
  const menu = useRef<HTMLDialogElement>(null)

  function montrer(i: number) {
    destination.current = null
    balade.current?.arreter()
    courantRef.current = i
    setCourant(i)
    setEnMarche(false)
    history.replaceState(null, '', i ? `#${LIEUX[i].slug}` : location.pathname)
    if (i < LIEUX.length - 1) new Image().src = `/lieux/${i + 1}.webp`
  }

  function aller(i: number) {
    if (i < 0 || i >= LIEUX.length || i === courantRef.current || destination.current !== null) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !balade.current) {
      montrer(i)
      return
    }
    destination.current = i
    setEnMarche(true)
    balade.current.demarrer(courantRef.current, i, () => montrer(i))
  }

  function passerLaMarche() {
    if (destination.current !== null) montrer(destination.current)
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

  return (
    <main className={s.page}>
      <div className={s.cadre}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={s.scene} src={`/lieux/${courant}.webp`} alt={lieu.decor} />
        <canvas ref={toile} className={s.toile} hidden aria-hidden="true" />
      </div>
      <div className={s.voile} hidden={enMarche} />

      <header className={s.entete} hidden={enMarche}>
        <Link href="/" aria-label="Reboot, revivre l’ouverture" className={s.marque}>
          <Logo />
        </Link>
        <button className={s.menuBouton} onClick={() => menu.current?.showModal()}>
          Menu
        </button>
      </header>

      {!enMarche && (
        <section key={courant} className={s.texte} aria-live="polite">
          <p className={s.surtitre}>{lieu.surtitre}</p>
          <h1>{lieu.titre}</h1>
          <p className={s.phrase}>{lieu.texte}</p>
          {typeof lieu.vers === 'number' ? (
            <button className="bouton bouton-clair" onClick={() => aller(lieu.vers as number)}>
              {lieu.action}
            </button>
          ) : (
            <Link className="bouton bouton-clair" href={lieu.vers}>
              {lieu.action}
            </Link>
          )}
        </section>
      )}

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
