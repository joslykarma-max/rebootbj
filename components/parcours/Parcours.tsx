'use client'

// Le cadre commun des demandes, dans le style des pages des lieux : le ciel du lieu en fond,
// son image dans une arche, et une carte de papier avec une question par écran.
// Le fil en haut de la carte montre l'avancée ; on peut y revenir à une étape déjà remplie.

import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { LIEUX } from '@/lib/lieux'
import { Logo } from '../Logo'
import s from './Parcours.module.css'

export type Etape = {
  /** Titre de la question. */
  titre: string
  /** Nom court de l'étape, pour le fil (« Date », « Budget »…). */
  court?: string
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

export function Parcours({
  decor,
  surtitre,
  etapes,
  etape,
  setEtape,
  envoyer,
  libelleEnvoi,
  merci,
  retourHref = '/lieux',
}: Props) {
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

  const plusieurs = etapes.length > 1
  const avance = envoi === 'fait' || !plusieurs ? 1 : etape / (etapes.length - 1)

  return (
    <main
      className={s.page}
      style={
        {
          '--ciel': LIEUX[decor]?.fond ?? '#4a1d24',
          '--avance': avance,
        } as CSSProperties
      }
    >
      <header className={s.entete}>
        <Link href="/lieux" className={s.marque} aria-label="Reboot, retour aux lieux">
          <Logo />
        </Link>
        <Link href={retourHref} className={s.quitter}>
          <span aria-hidden="true">←</span> Revenir au lieu
        </Link>
      </header>

      <div className={s.scene}>
        <div className={s.carte}>
          {envoi === 'fait' ? (
            <div className={s.merci}>
              <p className={s.surtitre}>{surtitre}</p>
              <h1 ref={titre} tabIndex={-1}>
                Merci.
              </h1>
              {merci}
              <Link className={`bouton ${s.boutonFlamme}`} href="/lieux">
                Revenir à la Maison
              </Link>
            </div>
          ) : (
            <form onSubmit={suivant} noValidate>
              <p className={s.surtitre}>{surtitre}</p>
              {plusieurs && (
                <nav className={s.fil} aria-label={`Étape ${etape + 1} sur ${etapes.length}`}>
                  <div className={s.ligne}>
                    <span className={s.flamme} aria-hidden="true" />
                    <ol>
                      {etapes.map((e, k) => (
                        <li key={k}>
                          <button
                            type="button"
                            className={`${s.arret} ${k < etape ? s.arretFait : ''} ${k === etape ? s.arretActif : ''}`}
                            disabled={k >= etape}
                            aria-current={k === etape ? 'step' : undefined}
                            aria-label={`Étape ${k + 1}\u00a0: ${e.court ?? e.titre}${k < etape ? ', revenir à cette étape' : ''}`}
                            onClick={() => {
                              setErreur(null)
                              setEtape(k)
                            }}
                          >
                            <span className={s.point} aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ol>
                  </div>
                  <p className={s.progression} aria-hidden="true">
                    {etape + 1} / {etapes.length}
                    {courante.court && <> · {courante.court}</>}
                  </p>
                </nav>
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
                <button className={`bouton ${s.boutonFlamme}`} type="submit" disabled={envoi === 'en-cours'}>
                  {derniere ? (envoi === 'en-cours' ? 'Envoi…' : libelleEnvoi) : 'Continuer'}
                </button>
              </div>
            </form>
          )}
        </div>

        <figure className={s.arche} aria-hidden="true">
          <div className={s.archeCadre}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/lieux/${decor}.webp`} alt="" width={1344} height={752} />
          </div>
        </figure>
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
    const r = (await rep.json().catch(() => ({}))) as {
      ok?: boolean
      erreur?: string
    }
    if (rep.ok && r.ok) return null
    return r.erreur ?? 'L’envoi n’a pas abouti. Réessayez dans un instant.'
  } catch {
    return 'Pas de connexion. Vérifiez votre réseau, puis réessayez.'
  }
}
