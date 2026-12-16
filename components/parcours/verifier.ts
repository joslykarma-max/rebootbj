import { emailValide, telephoneValide } from '@/lib/demandes'
import type { Coordonnees } from './champs'

export function verifierContact(c: Coordonnees, nomFacultatif = false): string | null {
  if (!nomFacultatif && c.nom.trim().length < 2) return 'Indiquez votre nom.'
  if (c.canal === 'email') return emailValide(c.email) ? null : 'Indiquez une adresse e-mail valide.'
  return telephoneValide(c.telephone) ? null : 'Indiquez un numéro valide, avec l’indicatif si vous êtes hors du Bénin.'
}
