'use client'

// Le cadre commun des demandes : le décor du lieu en fond, une carte claire
// avec une question par écran, la progression, et les boutons Retour / Continuer.

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Logo } from '../Logo'
import s from './Parcours.module.css'

export type Etape = {
  /** Titre de la question. */
  titre: string
  aide?: string
  contenu: React.ReactNode
  /** Renvoie un message si l'étape est incomplète. */
  verifier?: () => string | null
}

type Props = {
  decor: number
  surtitre: string
  etapes: Etape[]
  etape: number
  setEtape: (n: number) => void
  envoyer: () => Promise<string | null>
  libelleEnvoi: string
  merci: React.ReactNode
  retourHref?: string
}

export function Parcours({ decor, surtitre, etapes, etape, setEtape, envoyer, libelleEnvoi, merci, retourHref = '/lieux' }: Props) {
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState<'non' | 'en-cours' | 'fait'>('non')
  const titre = useRef<HTMLHeadingElement>(null)
  const premiere = useRef(true)
  const derniere = etape === etapes.length - 1
  const courante = etapes[etape]

  // À chaque changement d'écran, on place le focus sur la question.
  useEffect(() => {
    if (premiere.current) {
      premiere.current = false
      return
    }
    titre.current?.focus()
  }, [etape, envoi === 'fait'])

  async function suivant(e: React.FormEvent) {
    e.preventDefault()
    const probleme = courante.verifier?.() ?? null
    setErreur(probleme)
    if (probleme) return
    if (!derniere) {
      setEtape(etape + 1)
      return
    }
    setEnvoi('en-cours')
    const echec = await envoyer()
    if (echec) {
      setErreur(echec)
      setEnvoi('non')
    } else {
      setEnvoi('fait')
    }
  }

  return (
    <main className={s.page}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.decor} src={`/lieux/${decor}.webp`} alt="" />
      <div className={s.voile} />

      <header className={s.entete}>
        <Link href="/lieux" className={s.marque} aria-label="Reboot, retour aux lieux">
          <Logo plaque />
        </Link>
        <Link href={retourHref} className={s.quitter}>
          Revenir au lieu
        </Link>
      </header>

      <div className={s.carte}>
        {envoi === 'fait' ? (
          <div className={s.merci}>
            <h1 ref={titre} tabIndex={-1}>
              Merci.
            </h1>
            {merci}
            <Link className="bouton" href="/lieux">
              Revenir à la Maison
            </Link>
          </div>
        ) : (
          <form onSubmit={suivant} noValidate>
            <div className={s.haut}>
              <p className={s.surtitre}>{surtitre}</p>
              {etapes.length > 1 && (
                <p className={s.progression} aria-label={`Étape ${etape + 1} sur ${etapes.length}`}>
                  {etape + 1} / {etapes.length}
                </p>
              )}
            </div>
            {etapes.length > 1 && (
              <div className={s.barre} aria-hidden="true">
                <div style={{ transform: `scaleX(${(etape + 1) / etapes.length})` }} />
              </div>
            )}

            <div key={etape} className={s.etape}>
              <h1 ref={titre} tabIndex={-1}>
                {courante.titre}
              </h1>
              {courante.aide && <p className={s.aide}>{courante.aide}</p>}
              <div className={s.champs}>{courante.contenu}</div>
            </div>

            {/* Champ piège pour les robots, invisible pour les visiteurs. */}
            <input type="text" name="site" tabIndex={-1} autoComplete="off" className={s.piege} aria-hidden="true" />

            <p className={s.erreur} role="alert">
              {erreur}
            </p>

            <div className={s.actions}>
              {etape > 0 ? (
                <button
                  type="button"
                  className="lien"
                  onClick={() => {
                    setErreur(null)
                    setEtape(etape - 1)
                  }}
                >
                  Retour
                </button>
              ) : (
                <span />
              )}
              <button className="bouton" type="submit" disabled={envoi === 'en-cours'}>
                {derniere ? (envoi === 'en-cours' ? 'Envoi…' : libelleEnvoi) : 'Continuer'}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  )
}

/** Envoie la demande à l'API. Renvoie un message d'erreur, ou null si tout va bien. */
export async function envoyerDemande(donnees: Record<string, unknown>): Promise<string | null> {
  try {
    const piege = (document.querySelector('input[name="site"]') as HTMLInputElement | null)?.value
    const rep = await fetch('/api/demandes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...donnees, site: piege || undefined }),
    })
    const r = (await rep.json().catch(() => ({}))) as { ok?: boolean; erreur?: string }
    if (rep.ok && r.ok) return null
    return r.erreur ?? 'L’envoi n’a pas abouti. Réessayez dans un instant.'
  } catch {
    return 'Pas de connexion. Vérifiez votre réseau, puis réessayez.'
  }
}
