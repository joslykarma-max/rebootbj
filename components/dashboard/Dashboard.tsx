'use client'

// Le dashboard des demandes, réservé aux comptes listés dans la collection
// Firestore `admins` (un document par uid). Les demandes arrivent en direct.

import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore'
import { useEffect, useMemo, useState } from 'react'
import {
  CANAUX,
  EXPERIENCES,
  STATUTS,
  TYPES,
  lienWhatsApp,
  lignesDemande,
  type Demande,
  type Statut,
  type TypeDemande,
} from '@/lib/demandes'
import { clientFirebase } from '@/lib/firebase'
import { Logo } from '../Logo'
import s from './Dashboard.module.css'

type Acces =
  | { etat: 'chargement' }
  | { etat: 'deconnecte'; erreur?: string }
  | { etat: 'refuse'; user: User }
  | { etat: 'admin'; user: User }

type FiltreStatut = 'actives' | 'toutes' | Statut

export default function Dashboard() {
  const [acces, setAcces] = useState<Acces>({ etat: 'chargement' })

  useEffect(() => {
    const { auth, db } = clientFirebase()
    return onAuthStateChanged(auth, async (user) => {
      if (!user) return setAcces({ etat: 'deconnecte' })
      try {
        const admin = await getDoc(doc(db, 'admins', user.uid))
        setAcces(admin.exists() ? { etat: 'admin', user } : { etat: 'refuse', user })
      } catch {
        setAcces({ etat: 'refuse', user })
      }
    })
  }, [])

  async function connexion() {
    const { auth } = clientFirebase()
    try {
      await signInWithPopup(auth, new GoogleAuthProvider())
    } catch (e) {
      const code = (e as { code?: string }).code
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setAcces({ etat: 'deconnecte', erreur: 'La connexion n’a pas abouti. Réessayez.' })
      }
    }
  }

  const deconnexion = () => signOut(clientFirebase().auth)

  if (acces.etat === 'chargement') {
    return (
      <main className={s.ecran}>
        <p className={s.discret}>Chargement…</p>
      </main>
    )
  }

  if (acces.etat !== 'admin') {
    return (
      <main className={s.ecran}>
        <div className={s.accueil}>
          <Logo taille={28} />
          <h1>Les demandes</h1>
          {acces.etat === 'refuse' ? (
            <>
              <p>
                Le compte <strong>{acces.user.email}</strong> n’a pas accès aux demandes.
              </p>
              <button className="bouton" onClick={deconnexion}>
                Changer de compte
              </button>
            </>
          ) : (
            <>
              <p>Connectez-vous pour voir les demandes reçues.</p>
              <button className="bouton" onClick={connexion}>
                Se connecter avec Google
              </button>
              {acces.erreur && <p className={s.erreur}>{acces.erreur}</p>}
            </>
          )}
        </div>
      </main>
    )
  }

  return <Demandes user={acces.user} deconnexion={deconnexion} />
}

/** Abonnement en direct aux demandes, puis affichage. */
function Demandes({ user, deconnexion }: { user: User; deconnexion: () => void }) {
  const [demandes, setDemandes] = useState<Demande[] | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    const { db } = clientFirebase()
    const q = query(collection(db, 'demandes'), orderBy('createdAt', 'desc'), limit(1000))
    return onSnapshot(
      q,
      (snap) => {
        setErreur(null)
        setDemandes(
          snap.docs.map((x) => {
            const v = x.data() as Omit<Demande, 'id' | 'createdAt'> & { createdAt?: Timestamp }
            return { ...v, id: x.id, createdAt: v.createdAt?.toDate() ?? null }
          }),
        )
      },
      () => setErreur('Impossible de lire les demandes. Vérifiez votre connexion, puis rechargez la page.'),
    )
  }, [])

  return <VueDemandes email={user.email} demandes={demandes} erreur={erreur} deconnexion={deconnexion} />
}

/** L'affichage des demandes (sans accès aux données, pour pouvoir le tester seul). */
export function VueDemandes({
  email,
  demandes,
  erreur,
  deconnexion,
}: {
  email: string | null
  demandes: Demande[] | null
  erreur: string | null
  deconnexion: () => void
}) {
  const [type, setType] = useState<TypeDemande | 'toutes'>('toutes')
  const [statut, setStatut] = useState<FiltreStatut>('actives')
  const [recherche, setRecherche] = useState('')
  const [choisie, setChoisie] = useState<string | null>(null)

  // Lien direct depuis l'e-mail : /dashboard?d=<id>
  useEffect(() => {
    const d = new URLSearchParams(location.search).get('d')
    if (d) {
      setChoisie(d)
      setStatut('toutes')
    }
  }, [])

  const filtrees = useMemo(() => {
    if (!demandes) return []
    const r = recherche.trim().toLowerCase()
    return demandes.filter((d) => {
      if (type !== 'toutes' && d.type !== type) return false
      if (statut === 'actives' && !(d.statut === 'nouvelle' || d.statut === 'en-cours')) return false
      if (statut !== 'actives' && statut !== 'toutes' && d.statut !== statut) return false
      if (!r) return true
      return [d.nom, d.telephone, d.email, d.destinataire, d.envie, d.message]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(r))
    })
  }, [demandes, type, statut, recherche])

  const compte = useMemo(() => {
    const debutMois = new Date()
    debutMois.setDate(1)
    debutMois.setHours(0, 0, 0, 0)
    const c = { nouvelle: 0, 'en-cours': 0, traitee: 0, mois: 0 }
    for (const d of demandes ?? []) {
      if (d.statut in c) c[d.statut as 'nouvelle']++
      if (d.createdAt && d.createdAt >= debutMois) c.mois++
    }
    return c
  }, [demandes])

  const selection = demandes?.find((d) => d.id === choisie) ?? null

  function ouvrir(id: string) {
    setChoisie(id)
    // Sur téléphone, le détail remplace la liste : on remonte jusqu'à lui.
    if (matchMedia('(max-width: 860px)').matches) {
      requestAnimationFrame(() => document.getElementById('detail-titre')?.closest('article')?.scrollIntoView({ block: 'start' }))
    }
  }

  return (
    <div className={s.app}>
      <header className={s.barre}>
        <div className={s.titre}>
          <Logo taille={20} />
          <span className={s.separateur} aria-hidden="true" />
          <span>Demandes</span>
        </div>
        <div className={s.compte}>
          <span className={s.email}>{email}</span>
          <button className="lien" onClick={deconnexion}>
            Se déconnecter
          </button>
        </div>
      </header>

      <section className={s.chiffres} aria-label="En résumé">
        <Chiffre valeur={compte.nouvelle} libelle="Nouvelles" accent onClick={() => setStatut('nouvelle')} />
        <Chiffre valeur={compte['en-cours']} libelle="En cours" onClick={() => setStatut('en-cours')} />
        <Chiffre valeur={compte.traitee} libelle="Traitées" onClick={() => setStatut('traitee')} />
        <Chiffre valeur={compte.mois} libelle="Reçues ce mois-ci" onClick={() => setStatut('toutes')} />
      </section>

      <div className={s.outils}>
        <div className={s.types} role="group" aria-label="Type de demande">
          {(['toutes', ...Object.keys(TYPES)] as (TypeDemande | 'toutes')[]).map((t) => (
            <button key={t} aria-pressed={type === t} onClick={() => setType(t)}>
              {t === 'toutes' ? 'Toutes' : TYPES[t]}
            </button>
          ))}
        </div>
        <div className={s.filtres}>
          <label className="sr-only" htmlFor="filtre-statut">
            Statut
          </label>
          <select id="filtre-statut" value={statut} onChange={(e) => setStatut(e.target.value as FiltreStatut)}>
            <option value="actives">À traiter</option>
            <option value="toutes">Tous les statuts</option>
            {(Object.keys(STATUTS) as Statut[]).map((k) => (
              <option key={k} value={k}>
                {STATUTS[k]}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="recherche">
            Rechercher
          </label>
          <input
            id="recherche"
            type="search"
            placeholder="Nom, téléphone, e-mail…"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>
      </div>

      {erreur && <p className={s.erreur}>{erreur}</p>}

      <div className={`${s.corps} ${selection ? s.avecDetail : ''}`}>
        <ul className={s.liste} aria-label="Demandes">
          {demandes === null && !erreur && <li className={s.discret}>Chargement…</li>}
          {demandes !== null && filtrees.length === 0 && (
            <li className={s.vide}>
              {demandes.length === 0
                ? 'Aucune demande pour l’instant. Elles apparaîtront ici dès qu’un visiteur en enverra une.'
                : 'Aucune demande ne correspond à ces filtres.'}
            </li>
          )}
          {filtrees.map((d) => (
            <li key={d.id}>
              <button className={`${s.ligne} ${d.id === choisie ? s.ligneActive : ''}`} onClick={() => ouvrir(d.id)}>
                <span className={`${s.pastille} ${s['st-' + d.statut]}`} aria-label={STATUTS[d.statut]} />
                <span className={s.ligneHaut}>
                  <span className={s.ligneType}>{libelleCourt(d)}</span>
                  <time className={s.ligneDate}>{d.createdAt ? dateRelative(d.createdAt) : ''}</time>
                </span>
                <span className={s.ligneNom}>{titreDemande(d)}</span>
                <span className={s.ligneResume}>{resume(d)}</span>
              </button>
            </li>
          ))}
        </ul>

        {selection ? (
          <Detail key={selection.id} d={selection} fermer={() => setChoisie(null)} />
        ) : (
          <div className={s.detailVide}>
            <p>Choisissez une demande pour la voir en détail.</p>
          </div>
        )}
      </div>
    </div>
  )
}

function Chiffre({ valeur, libelle, accent, onClick }: { valeur: number; libelle: string; accent?: boolean; onClick: () => void }) {
  return (
    <button className={`${s.chiffre} ${accent && valeur > 0 ? s.chiffreAccent : ''}`} onClick={onClick}>
      <span className={s.chiffreValeur}>{valeur}</span>
      <span className={s.chiffreLibelle}>{libelle}</span>
    </button>
  )
}

function Detail({ d, fermer }: { d: Demande; fermer: () => void }) {
  const [note, setNote] = useState(d.note ?? '')
  const [etat, setEtat] = useState<string | null>(null)
  const ref = doc(clientFirebase().db, 'demandes', d.id)

  async function maj(champs: Partial<Pick<Demande, 'statut' | 'note'>>, message: string) {
    try {
      await updateDoc(ref, { ...champs, majAt: serverTimestamp() })
      setEtat(message)
    } catch {
      setEtat('La modification n’a pas été enregistrée. Réessayez.')
    }
  }

  async function supprimer() {
    if (!confirm('Supprimer définitivement cette demande ?')) return
    try {
      await deleteDoc(ref)
      fermer()
    } catch {
      setEtat('La suppression a échoué.')
    }
  }

  const lignes = lignesDemande(d).filter(([k]) => !['Type', 'Nom', 'Préfère', 'Téléphone', 'E-mail'].includes(k))

  return (
    <article className={s.detail} aria-labelledby="detail-titre">
      <button className={`lien ${s.retour}`} onClick={fermer}>
        ← Toutes les demandes
      </button>
      <p className={s.detailType}>{libelleCourt(d)}</p>
      <h2 id="detail-titre">{titreDemande(d)}</h2>
      {d.createdAt && (
        <p className={s.discret}>
          Reçue le{' '}
          {d.createdAt.toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
        </p>
      )}

      <div className={s.statuts} role="group" aria-label="Statut">
        {(Object.keys(STATUTS) as Statut[]).map((k) => (
          <button key={k} aria-pressed={d.statut === k} onClick={() => maj({ statut: k }, `Statut : ${STATUTS[k]}.`)}>
            {STATUTS[k]}
          </button>
        ))}
      </div>

      <section className={s.contact}>
        <h3>Contact</h3>
        <p>
          {d.nom && <strong>{d.nom}</strong>}
          {d.nom && ' · '}
          {d.canal === 'email' ? 'préfère l’e-mail' : d.canal === 'appel' ? 'préfère un appel' : `préfère ${CANAUX.whatsapp}`}
        </p>
        <div className={s.boutonsContact}>
          {d.telephone && (
            <>
              <a className="bouton" href={lienWhatsApp(d.telephone)} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
              <a className="bouton bouton-clair" href={`tel:${d.telephone.replace(/[^\d+]/g, '')}`}>
                Appeler {d.telephone}
              </a>
            </>
          )}
          {d.email && (
            <a className={`bouton ${d.telephone ? 'bouton-clair' : ''}`} href={`mailto:${d.email}?subject=${encodeURIComponent('Votre demande Reboot')}`}>
              {d.email}
            </a>
          )}
        </div>
      </section>

      <dl className={s.champs}>
        {lignes.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      <section className={s.note}>
        <label htmlFor="note">Note interne</label>
        <textarea
          id="note"
          rows={3}
          value={note}
          maxLength={2000}
          placeholder="Devis envoyé, date proposée, rappel prévu…"
          onChange={(e) => setNote(e.target.value)}
        />
        <div className={s.noteActions}>
          <button className="bouton bouton-clair" disabled={note === (d.note ?? '')} onClick={() => maj({ note }, 'Note enregistrée.')}>
            Enregistrer la note
          </button>
          <button className={`lien ${s.supprimer}`} onClick={supprimer}>
            Supprimer
          </button>
        </div>
      </section>
      <p className={s.etat} role="status">
        {etat}
      </p>
    </article>
  )
}

function libelleCourt(d: Demande) {
  if (d.type === 'commande' && d.experience) return EXPERIENCES[d.experience]
  return TYPES[d.type]
}

function titreDemande(d: Demande) {
  if (d.type === 'cadeau') return `Cadeau pour ${d.destinataire ?? '…'}`
  return d.nom || d.telephone || d.email || 'Sans nom'
}

function resume(d: Demande) {
  if (d.type === 'cadeau') return [d.occasion, d.nom && `de ${d.nom}`].filter(Boolean).join(' · ')
  if (d.type === 'commande')
    return [d.personnes && `${d.personnes} pers.`, d.date && new Date(d.date + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }), d.budget]
      .filter(Boolean)
      .join(' · ')
  if (d.type === 'contact') return d.message?.slice(0, 90)
  return 'Veut être prévenu de la prochaine édition'
}

function dateRelative(date: Date) {
  const minutes = Math.round((Date.now() - date.getTime()) / 60_000)
  if (minutes < 1) return 'à l’instant'
  if (minutes < 60) return `il y a ${minutes} min`
  const heure = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  const jour = new Date()
  jour.setHours(0, 0, 0, 0)
  if (date >= jour) return heure
  const hier = new Date(jour.getTime() - 86_400_000)
  if (date >= hier) return `hier, ${heure}`
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}
