// Types et validation des demandes, partagés par les formulaires, l'API et le dashboard.

export const TYPES = {
  commande: 'Moment sur mesure',
  cadeau: 'Cadeau',
  groupe: 'Reboot de groupe',
  contact: 'Message',
} as const
export type TypeDemande = keyof typeof TYPES

export const EXPERIENCES = {
  'soir-a-deux': 'Un soir à deux',
  'au-fil-de-l-eau': 'Au fil de l’eau',
  'sur-mesure': 'Sur mesure',
} as const
export type Experience = keyof typeof EXPERIENCES

export const CANAUX = {
  whatsapp: 'WhatsApp',
  appel: 'Appel',
  email: 'E-mail',
} as const
export type Canal = keyof typeof CANAUX

export const BUDGETS = [
  'Moins de 50 000 FCFA',
  '50 000 à 100 000 FCFA',
  '100 000 à 250 000 FCFA',
  '250 000 à 500 000 FCFA',
  'Plus de 500 000 FCFA',
  'À définir ensemble',
] as const

export const OCCASIONS = [
  'Anniversaire',
  'En amoureux',
  'Remerciement',
  'Mariage ou fiançailles',
  'Naissance',
  'Juste comme ça',
] as const

export const STATUTS = {
  nouvelle: 'Nouvelle',
  'en-cours': 'En cours',
  traitee: 'Traitée',
  archivee: 'Archivée',
} as const
export type Statut = keyof typeof STATUTS

/** Ce que le visiteur envoie, une fois nettoyé. */
export type DemandeEntrante = {
  type: TypeDemande
  nom?: string
  canal: Canal
  telephone?: string
  email?: string
  experience?: Experience
  envie?: string
  personnes?: number
  date?: string
  flexible?: boolean
  budget?: string
  destinataire?: string
  occasion?: string
  message?: string
}

/** Ce qui est stocké et affiché dans le dashboard. */
export type Demande = DemandeEntrante & {
  id: string
  statut: Statut
  createdAt: Date | null
  note?: string
}

/** Limites de longueur, identiques à celles des règles Firestore. */
const MAX = {
  nom: 120,
  telephone: 40,
  email: 160,
  envie: 2000,
  message: 2000,
  destinataire: 80,
  occasion: 120,
  budget: 60,
  date: 20,
} as const

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function emailValide(v: string) {
  return EMAIL_RE.test(v.trim())
}

export function telephoneValide(v: string) {
  return v.replace(/\D/g, '').length >= 8
}

function texte(v: unknown, max: number): string | undefined {
  if (typeof v !== 'string') return undefined
  const t = v.trim().replace(/\s+\n/g, '\n')
  return t ? t.slice(0, max) : undefined
}

type Resultat = { ok: true; data: DemandeEntrante } | { ok: false; erreur: string }

/** Vérifie et nettoie une demande venue du navigateur. */
export function validerDemande(brut: unknown): Resultat {
  if (!brut || typeof brut !== 'object') return { ok: false, erreur: 'Demande vide.' }
  const b = brut as Record<string, unknown>

  const type = b.type as TypeDemande
  if (!(type in TYPES)) return { ok: false, erreur: 'Type de demande inconnu.' }

  const canal = b.canal as Canal
  if (!(canal in CANAUX)) return { ok: false, erreur: 'Choisissez comment vous joindre.' }

  const d: DemandeEntrante = { type, canal }
  d.nom = texte(b.nom, MAX.nom)
  d.telephone = texte(b.telephone, MAX.telephone)
  d.email = texte(b.email, MAX.email)?.toLowerCase()

  if (type !== 'groupe' && (!d.nom || d.nom.length < 2)) {
    return { ok: false, erreur: 'Indiquez votre nom.' }
  }
  if (canal === 'email' && !(d.email && emailValide(d.email))) {
    return { ok: false, erreur: 'Indiquez une adresse e-mail valide.' }
  }
  if (canal !== 'email' && !(d.telephone && telephoneValide(d.telephone))) {
    return { ok: false, erreur: 'Indiquez un numéro de téléphone valide.' }
  }
  if (d.email && !emailValide(d.email)) d.email = undefined
  if (d.telephone && !telephoneValide(d.telephone)) d.telephone = undefined

  if (type === 'commande' || type === 'cadeau') {
    const exp = b.experience as Experience
    if (exp in EXPERIENCES) d.experience = exp
    d.budget = texte(b.budget, MAX.budget)
  }

  if (type === 'commande') {
    d.envie = texte(b.envie, MAX.envie)
    const p = Number(b.personnes)
    if (Number.isInteger(p) && p >= 1 && p <= 500) d.personnes = p
    d.flexible = b.flexible === true
    const date = texte(b.date, MAX.date)
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) d.date = date
    if (!d.experience) return { ok: false, erreur: 'Choisissez une expérience.' }
    if (d.experience === 'sur-mesure' && !d.envie) {
      return { ok: false, erreur: 'Décrivez votre envie en quelques mots.' }
    }
  }

  if (type === 'cadeau') {
    d.destinataire = texte(b.destinataire, MAX.destinataire)
    d.occasion = texte(b.occasion, MAX.occasion)
    d.message = texte(b.message, MAX.message)
    if (!d.destinataire) return { ok: false, erreur: 'Indiquez le prénom de la personne.' }
  }

  if (type === 'contact') {
    d.message = texte(b.message, MAX.message)
    if (!d.message) return { ok: false, erreur: 'Écrivez votre message.' }
  }

  // Firestore refuse les champs `undefined` : on les retire.
  for (const k of Object.keys(d) as (keyof DemandeEntrante)[]) {
    if (d[k] === undefined) delete d[k]
  }
  return { ok: true, data: d }
}

/** Lien WhatsApp à partir d'un numéro béninois ou international. */
export function lienWhatsApp(telephone: string) {
  let n = telephone.replace(/\D/g, '')
  if (n.startsWith('00')) n = n.slice(2)
  if (n.length === 8) n = '22901' + n // ancien format à 8 chiffres
  else if (n.length === 10 && n.startsWith('01')) n = '229' + n
  return `https://wa.me/${n}`
}

/** Date lisible en français, ex. « samedi 14 février 2027 ». */
export function dateLisible(iso?: string) {
  if (!iso) return undefined
  const d = new Date(iso + 'T12:00:00')
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

/** Résumé en lignes « libellé : valeur », pour l'e-mail et le dashboard. */
export function lignesDemande(d: DemandeEntrante): [string, string][] {
  const l: [string, string][] = []
  const add = (k: string, v?: string | number) => {
    if (v !== undefined && v !== '') l.push([k, String(v)])
  }
  add('Type', TYPES[d.type])
  if (d.experience) add('Expérience', EXPERIENCES[d.experience])
  add('Pour', d.destinataire)
  add('Occasion', d.occasion)
  add('Envie', d.envie)
  add('Personnes', d.personnes)
  if (d.date || d.flexible) {
    add('Date souhaitée', d.date ? `${dateLisible(d.date)}${d.flexible ? ', flexible' : ''}` : 'Dates flexibles')
  }
  add('Budget', d.budget)
  add('Message', d.message)
  add('Nom', d.nom)
  add('Préfère', CANAUX[d.canal])
  add('Téléphone', d.telephone)
  add('E-mail', d.email)
  return l
}
