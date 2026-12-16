// Firebase côté navigateur (dashboard uniquement).
import { getApps, initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { firebaseConfig } from './firebase-config'

export function clientFirebase() {
  const app = getApps().find((a) => a.name === '[DEFAULT]') ?? initializeApp(firebaseConfig)
  return { auth: getAuth(app), db: getFirestore(app) }
}
