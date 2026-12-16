'use client'

// « Les Reboot de groupe » : pas encore de date annoncée,
// on laisse un contact pour être prévenu de la prochaine édition.

import { useState } from 'react'
import { ChampsContact, type Coordonnees } from './champs'
import { Parcours, envoyerDemande } from './Parcours'
import { verifierContact } from './verifier'

export default function Groupe() {
  const [etape, setEtape] = useState(0)
  const [contact, setContact] = useState<Coordonnees>({ nom: '', canal: 'whatsapp', telephone: '', email: '' })

  return (
    <Parcours
      decor={4}
      surtitre="Les Reboot de groupe"
      retourHref="/lieux#grande-table"
      etape={etape}
      setEtape={setEtape}
      etapes={[
        {
          titre: 'Une place à table, même si vous venez seul.',
          aide: 'De temps en temps, on se retrouve autour d’une grande table pour une découverte commune. La prochaine édition n’a pas encore de date : laissez un contact, on vous prévient dès qu’elle est annoncée.',
          contenu: <ChampsContact valeur={contact} onChange={setContact} nomFacultatif libelleNom="Votre prénom" />,
          verifier: () => verifierContact(contact, true),
        },
      ]}
      libelleEnvoi="Me prévenir"
      envoyer={() => envoyerDemande({ type: 'groupe', ...contact })}
      merci={<p>C’est noté. Vous serez parmi les premiers à connaître la date de la prochaine grande table.</p>}
    />
  )
}
