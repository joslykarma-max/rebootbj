'use client'

// « Commander mon Reboot » : une question par écran.
// Envie → nombre de personnes → date → budget → contact → récapitulatif.

import { useState } from 'react'
import { BUDGETS, CANAUX, EXPERIENCES, dateLisible, type Experience } from '@/lib/demandes'
import { ChampsContact, Choix, Compteur, Recap, Zone, type Coordonnees } from './champs'
import { Parcours, envoyerDemande, type Etape } from './Parcours'
import { verifierContact } from './verifier'
import s from './Parcours.module.css'

const OPTIONS_EXPERIENCE: { valeur: Experience; libelle: string; detail: string }[] = [
  { valeur: 'soir-a-deux', libelle: EXPERIENCES['soir-a-deux'], detail: 'Une soirée préparée autour de votre histoire.' },
  { valeur: 'au-fil-de-l-eau', libelle: EXPERIENCES['au-fil-de-l-eau'], detail: 'Quelques heures pour changer de rythme.' },
  { valeur: 'sur-mesure', libelle: 'Autre chose', detail: 'Racontez-nous, on l’imagine avec vous.' },
]

function aujourdhui() {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

export default function Commande({
  experienceInitiale,
  envieInitiale,
  budgetInitial,
}: {
  experienceInitiale?: Experience
  envieInitiale?: string
  budgetInitial?: string
}) {
  const [etape, setEtape] = useState(0)
  const [experience, setExperience] = useState<Experience | undefined>(experienceInitiale)
  const [envie, setEnvie] = useState(envieInitiale ?? '')
  const [personnes, setPersonnes] = useState(2)
  const [date, setDate] = useState('')
  const [flexible, setFlexible] = useState(false)
  const [budget, setBudget] = useState<string | undefined>(budgetInitial)
  const [contact, setContact] = useState<Coordonnees>({ nom: '', canal: 'whatsapp', telephone: '', email: '' })

  const etapes: Etape[] = [
    {
      titre: 'Qu’avez-vous envie de vivre ?',
      court: 'Envie',
      contenu: (
        <>
          <Choix legende="Expérience" grand options={OPTIONS_EXPERIENCE} valeur={experience} onChange={setExperience} />
          <Zone
            libelle={experience === 'sur-mesure' ? 'Votre envie' : 'Votre envie, en quelques mots (facultatif)'}
            valeur={envie}
            onChange={setEnvie}
            rows={3}
            placeholder="Un anniversaire de rencontre, une surprise, un moment pour souffler…"
          />
        </>
      ),
      verifier: () =>
        !experience
          ? 'Choisissez une expérience.'
          : experience === 'sur-mesure' && envie.trim().length < 3
            ? 'Décrivez votre envie en quelques mots.'
            : null,
    },
    {
      titre: 'Vous serez combien ?',
      court: 'Nombre',
      contenu: <Compteur valeur={personnes} onChange={setPersonnes} />,
    },
    {
      titre: 'Quand aimeriez-vous le vivre ?',
      court: 'Date',
      aide: 'Une date approximative suffit, on confirmera la disponibilité avec vous.',
      contenu: (
        <>
          <div className={s.champ}>
            <label htmlFor="date-souhaitee">Date souhaitée</label>
            <input id="date-souhaitee" type="date" min={aujourdhui()} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <label className={s.case}>
            <input type="checkbox" checked={flexible} onChange={(e) => setFlexible(e.target.checked)} />
            Mes dates sont flexibles
          </label>
        </>
      ),
      verifier: () => (!date && !flexible ? 'Choisissez une date, ou indiquez que vous êtes flexible.' : null),
    },
    {
      titre: 'Quel budget envisagez-vous ?',
      court: 'Budget',
      aide: 'C’est indicatif : il nous aide à vous proposer le bon moment.',
      contenu: <Choix legende="Budget indicatif" options={BUDGETS} valeur={budget} onChange={setBudget} />,
      verifier: () => (!budget ? 'Choisissez une fourchette, ou « À définir ensemble ».' : null),
    },
    {
      titre: 'Comment vous joindre ?',
      court: 'Contact',
      contenu: <ChampsContact valeur={contact} onChange={setContact} />,
      verifier: () => verifierContact(contact),
    },
    {
      titre: 'Votre demande',
      court: 'Récapitulatif',
      aide: 'Relisez avant d’envoyer. Nous revenons vers vous avec un devis et la disponibilité.',
      contenu: (
        <Recap
          modifier={setEtape}
          lignes={[
            ['Expérience', experience && (experience === 'sur-mesure' ? 'Sur mesure' : EXPERIENCES[experience]), 0],
            ['Envie', envie.trim(), 0],
            ['Personnes', String(personnes), 1],
            ['Date', date ? `${dateLisible(date)}${flexible ? ', flexible' : ''}` : flexible ? 'Dates flexibles' : undefined, 2],
            ['Budget', budget, 3],
            ['Nom', contact.nom.trim(), 4],
            [CANAUX[contact.canal], contact.canal === 'email' ? contact.email : contact.telephone, 4],
          ]}
        />
      ),
    },
  ]

  return (
    <Parcours
      decor={experienceInitiale === 'soir-a-deux' ? 1 : experienceInitiale === 'au-fil-de-l-eau' ? 2 : 3}
      surtitre="Commander mon Reboot"
      retourHref={experienceInitiale ? `/lieux#${experienceInitiale}` : '/lieux#atelier'}
      etapes={etapes}
      etape={etape}
      setEtape={setEtape}
      libelleEnvoi="Envoyer ma demande"
      envoyer={() =>
        envoyerDemande({
          type: 'commande',
          experience,
          envie,
          personnes,
          date: date || undefined,
          flexible,
          budget,
          ...contact,
        })
      }
      merci={
        <p>
          Votre demande est bien arrivée{contact.nom ? `, ${contact.nom.trim().split(' ')[0]}` : ''}. Nous revenons vers vous{' '}
          {contact.canal === 'email' ? 'par e-mail' : contact.canal === 'whatsapp' ? 'sur WhatsApp' : 'par téléphone'} avec un devis
          et la disponibilité.
        </p>
      }
    />
  )
}
