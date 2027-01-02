'use client'

// « Offrir un Reboot » : destinataire → occasion → moment → message → acheteur → enveloppe.

import { useState } from 'react'
import { BUDGETS, CANAUX, EXPERIENCES, OCCASIONS, type Experience } from '@/lib/demandes'
import { ChampsContact, Choix, Recap, Texte, Zone, type Coordonnees } from './champs'
import { Parcours, envoyerDemande, type Etape } from './Parcours'
import { verifierContact } from './verifier'
import s from './Parcours.module.css'

const MOMENTS: { valeur: Experience; libelle: string }[] = [
  { valeur: 'soir-a-deux', libelle: EXPERIENCES['soir-a-deux'] },
  { valeur: 'au-fil-de-l-eau', libelle: EXPERIENCES['au-fil-de-l-eau'] },
  { valeur: 'sur-mesure', libelle: 'À composer ensemble' },
]

export default function Cadeau({ experienceInitiale }: { experienceInitiale?: Experience } = {}) {
  const [etape, setEtape] = useState(0)
  const [destinataire, setDestinataire] = useState('')
  const [occasion, setOccasion] = useState<string>()
  const [experience, setExperience] = useState<Experience | undefined>(experienceInitiale)
  const [budget, setBudget] = useState<string>()
  const [message, setMessage] = useState('')
  const [contact, setContact] = useState<Coordonnees>({ nom: '', canal: 'whatsapp', telephone: '', email: '' })

  const prenom = destinataire.trim() || 'cette personne'
  const moment = MOMENTS.find((m) => m.valeur === experience)?.libelle

  const etapes: Etape[] = [
    {
      titre: 'À qui aimeriez-vous offrir un moment à part ?',
      court: 'Pour qui',
      contenu: (
        <Texte libelle="Son prénom" valeur={destinataire} onChange={setDestinataire} maxLength={80} autoComplete="off" />
      ),
      verifier: () => (destinataire.trim().length < 2 ? 'Indiquez son prénom.' : null),
    },
    {
      titre: `Pour quelle occasion ?`,
      court: 'Occasion',
      contenu: <Choix legende="Occasion" options={OCCASIONS} valeur={occasion} onChange={setOccasion} />,
      verifier: () => (!occasion ? 'Choisissez une occasion.' : null),
    },
    {
      titre: `Quel moment offrir à ${prenom} ?`,
      court: 'Moment',
      contenu: (
        <>
          <Choix legende="Moment" grand options={MOMENTS} valeur={experience} onChange={setExperience} />
          <p className={s.sousTitre}>Budget indicatif</p>
          <Choix legende="Budget indicatif" options={BUDGETS} valeur={budget} onChange={setBudget} />
        </>
      ),
      verifier: () => (!experience ? 'Choisissez un moment.' : !budget ? 'Choisissez un budget indicatif.' : null),
    },
    {
      titre: 'Un mot pour accompagner le cadeau ?',
      court: 'Votre mot',
      aide: 'Il sera glissé dans l’enveloppe. Vous pouvez le laisser vide.',
      contenu: (
        <Zone
          libelle="Votre message (facultatif)"
          valeur={message}
          onChange={setMessage}
          max={600}
          placeholder={`Pour ${prenom}, parce que…`}
        />
      ),
    },
    {
      titre: 'Et vous, comment vous joindre ?',
      court: 'Contact',
      aide: 'Nous vous contactons pour finaliser le cadeau. Rien n’est envoyé à la personne sans votre accord.',
      contenu: <ChampsContact valeur={contact} onChange={setContact} />,
      verifier: () => verifierContact(contact),
    },
    {
      titre: 'Votre cadeau',
      court: 'Enveloppe',
      contenu: (
        <>
          <div className={s.enveloppe}>
            <p className={s.enveloppePour}>Pour {prenom}</p>
            {occasion && <p className={s.enveloppeOccasion}>{occasion}</p>}
            {moment && <p className={s.enveloppeMoment}>{moment}</p>}
            {message.trim() && <p className={s.enveloppeMessage}>« {message.trim()} »</p>}
            <p className={s.enveloppeDe}>De la part de {contact.nom.trim()}</p>
          </div>
          <Recap
            modifier={setEtape}
            lignes={[
              ['Pour', destinataire.trim(), 0],
              ['Occasion', occasion, 1],
              ['Moment', moment, 2],
              ['Budget', budget, 2],
              ['Message', message.trim() || 'Sans message', 3],
              [CANAUX[contact.canal], contact.canal === 'email' ? contact.email : contact.telephone, 4],
            ]}
          />
        </>
      ),
    },
  ]

  return (
    <Parcours
      decor={5}
      surtitre="Offrir un Reboot"
      retourHref="/lieux#cadeau"
      etapes={etapes}
      etape={etape}
      setEtape={setEtape}
      libelleEnvoi="Préparer ce cadeau"
      envoyer={() =>
        envoyerDemande({ type: 'cadeau', destinataire, occasion, experience, budget, message, ...contact })
      }
      merci={
        <p>
          Le cadeau pour {prenom} est entre nos mains. Nous vous contactons{' '}
          {contact.canal === 'email' ? 'par e-mail' : contact.canal === 'whatsapp' ? 'sur WhatsApp' : 'par téléphone'} pour le
          finaliser.
        </p>
      }
    />
  )
}
