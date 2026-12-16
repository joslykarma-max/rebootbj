'use client'

// Les champs des demandes, dans le style de la Maison.

import { useId } from 'react'
import { CANAUX, type Canal } from '@/lib/demandes'
import s from './Parcours.module.css'

/** Choix unique présenté en pastilles (boutons radio). */
export function Choix<T extends string>({
  options,
  valeur,
  onChange,
  legende,
  grand,
}: {
  options: readonly T[] | { valeur: T; libelle: string; detail?: string }[]
  valeur: T | undefined
  onChange: (v: T) => void
  legende: string
  grand?: boolean
}) {
  const nom = useId()
  type Option = { valeur: T; libelle: string; detail?: string }
  const liste: Option[] = (options as readonly (T | Option)[]).map((o) =>
    typeof o === 'string' ? { valeur: o, libelle: o } : o,
  )
  return (
    <fieldset className={`${s.choix} ${grand ? s.choixGrand : ''}`}>
      <legend className="sr-only">{legende}</legend>
      {liste.map((o) => (
        <label key={o.valeur} className={valeur === o.valeur ? s.coche : undefined}>
          <input type="radio" name={nom} value={o.valeur} checked={valeur === o.valeur} onChange={() => onChange(o.valeur)} />
          <span className={s.choixLibelle}>{o.libelle}</span>
          {o.detail && <span className={s.choixDetail}>{o.detail}</span>}
        </label>
      ))}
    </fieldset>
  )
}

export function Texte({
  libelle,
  valeur,
  onChange,
  ...reste
}: {
  libelle: string
  valeur: string
  onChange: (v: string) => void
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'>) {
  const id = useId()
  return (
    <div className={s.champ}>
      <label htmlFor={id}>{libelle}</label>
      <input id={id} value={valeur} onChange={(e) => onChange(e.target.value)} {...reste} />
    </div>
  )
}

export function Zone({
  libelle,
  valeur,
  onChange,
  max = 2000,
  ...reste
}: {
  libelle: string
  valeur: string
  onChange: (v: string) => void
  max?: number
} & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange' | 'value'>) {
  const id = useId()
  return (
    <div className={s.champ}>
      <label htmlFor={id}>{libelle}</label>
      <textarea id={id} rows={5} maxLength={max} value={valeur} onChange={(e) => onChange(e.target.value)} {...reste} />
      {valeur.length > max * 0.8 && (
        <span className={s.compte}>
          {valeur.length} / {max}
        </span>
      )}
    </div>
  )
}

/** Nombre de personnes, avec − et +. */
export function Compteur({ valeur, onChange }: { valeur: number; onChange: (n: number) => void }) {
  const id = useId()
  const borne = (n: number) => Math.max(1, Math.min(200, Math.round(n) || 1))
  return (
    <div className={s.compteur}>
      <button type="button" onClick={() => onChange(borne(valeur - 1))} aria-label="Une personne de moins" disabled={valeur <= 1}>
        −
      </button>
      <label htmlFor={id} className="sr-only">
        Nombre de personnes
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={1}
        max={200}
        value={valeur}
        onChange={(e) => onChange(borne(Number(e.target.value)))}
      />
      <button type="button" onClick={() => onChange(borne(valeur + 1))} aria-label="Une personne de plus">
        +
      </button>
      <span className={s.compteurUnite}>{valeur > 1 ? 'personnes' : 'personne'}</span>
    </div>
  )
}

export type Coordonnees = { nom: string; canal: Canal; telephone: string; email: string }

/** Nom, moyen de contact préféré, puis le numéro ou l'adresse. */
export function ChampsContact({
  valeur,
  onChange,
  nomFacultatif,
  libelleNom = 'Votre nom',
}: {
  valeur: Coordonnees
  onChange: (v: Coordonnees) => void
  nomFacultatif?: boolean
  libelleNom?: string
}) {
  const maj = (p: Partial<Coordonnees>) => onChange({ ...valeur, ...p })
  return (
    <>
      <Texte
        libelle={nomFacultatif ? `${libelleNom} (facultatif)` : libelleNom}
        valeur={valeur.nom}
        onChange={(nom) => maj({ nom })}
        autoComplete="name"
        maxLength={120}
      />
      <p className={s.sousTitre}>Comment préférez-vous qu’on vous réponde ?</p>
      <Choix
        legende="Moyen de contact"
        options={(Object.keys(CANAUX) as Canal[]).map((c) => ({ valeur: c, libelle: CANAUX[c] }))}
        valeur={valeur.canal}
        onChange={(canal) => maj({ canal })}
      />
      {valeur.canal === 'email' ? (
        <Texte
          libelle="Votre adresse e-mail"
          type="email"
          inputMode="email"
          autoComplete="email"
          valeur={valeur.email}
          onChange={(email) => maj({ email })}
          maxLength={160}
          placeholder="prenom@exemple.com"
        />
      ) : (
        <Texte
          libelle={valeur.canal === 'whatsapp' ? 'Votre numéro WhatsApp' : 'Votre numéro de téléphone'}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          valeur={valeur.telephone}
          onChange={(telephone) => maj({ telephone })}
          maxLength={40}
          placeholder="+229 01 00 00 00 00"
        />
      )}
    </>
  )
}

/** Récapitulatif modifiable : chaque ligne renvoie à son écran. */
export function Recap({ lignes, modifier }: { lignes: [string, string | undefined, number][]; modifier: (etape: number) => void }) {
  return (
    <dl className={s.recap}>
      {lignes
        .filter(([, v]) => v)
        .map(([k, v, etape]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
            <button type="button" className="lien" onClick={() => modifier(etape)} aria-label={`Modifier : ${k}`}>
              Modifier
            </button>
          </div>
        ))}
    </dl>
  )
}
