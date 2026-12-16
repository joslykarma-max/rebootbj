import { getApps, initializeApp } from 'firebase/app'
import { addDoc, collection, getFirestore, serverTimestamp } from 'firebase/firestore/lite'
import { firebaseConfig } from '../firebase-config'
import type { DemandeEntrante } from '../demandes'

// Firestore « lite » passe par de simples requêtes HTTP : adapté aux fonctions Vercel.
// L'écriture est contrôlée par les règles Firestore (champs et longueurs autorisés).
function base() {
  const app = getApps().find((a) => a.name === 'serveur') ?? initializeApp(firebaseConfig, 'serveur')
  return getFirestore(app)
}

export async function enregistrerDemande(d: DemandeEntrante): Promise<string> {
  const ref = await addDoc(collection(base(), 'demandes'), {
    ...d,
    statut: 'nouvelle',
    createdAt: serverTimestamp(),
  })
  return ref.id
}
