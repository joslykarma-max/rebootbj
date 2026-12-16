'use client'

// « Nous écrire » : un message libre.

import { useState } from 'react'
import { ChampsContact, Zone, type Coordonnees } from './champs'
import { Parcours, envoyerDemande } from './Parcours'
import { verifierContact } from './verifier'

export default function Contact() {
  const [etape, setEtape] = useState(0)
  const [message, setMessage] = useState('')
  const [contact, setContact] = useState<Coordonnees>({ nom: '', canal: 'whatsapp', telephone: '', email: '' })

  return (
    <Parcours
      decor={0}
      surtitre="Nous écrire"
      etape={etape}
      setEtape={setEtape}
      etapes={[
        {
          titre: 'Une question, une idée ?',
          contenu: (
            <>
              <Zone libelle="Votre message" valeur={message} onChange={setMessage} rows={4} />
              <ChampsContact valeur={contact} onChange={setContact} />
            </>
          ),
          verifier: () => (message.trim().length < 3 ? 'Écrivez votre message.' : verifierContact(contact)),
        },
      ]}
      libelleEnvoi="Envoyer"
      envoyer={() => envoyerDemande({ type: 'contact', message, ...contact })}
      merci={<p>Votre message est bien arrivé. Nous vous répondons très vite.</p>}
    />
  )
}
