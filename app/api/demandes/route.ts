import { validerDemande } from '@/lib/demandes'
import { enregistrerDemande } from '@/lib/serveur/enregistrer'
import { notifier } from '@/lib/serveur/notifier'

// Limite simple contre les envois en rafale (par instance de fonction).
const recents = new Map<string, number[]>()
function tropDeDemandes(ip: string) {
  const maintenant = Date.now()
  const liste = (recents.get(ip) ?? []).filter((t) => maintenant - t < 10 * 60_000)
  liste.push(maintenant)
  recents.set(ip, liste)
  return liste.length > 8
}

const json = (corps: object, status = 200) => Response.json(corps, { status })

export async function POST(request: Request) {
  let brut: unknown
  try {
    brut = await request.json()
  } catch {
    return json({ ok: false, erreur: 'Requête illisible.' }, 400)
  }

  // Champ piège invisible : seuls les robots le remplissent.
  if (brut && typeof brut === 'object' && (brut as Record<string, unknown>).site) {
    return json({ ok: true })
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'inconnue'
  if (tropDeDemandes(ip)) {
    return json({ ok: false, erreur: 'Trop de demandes en peu de temps. Réessayez un peu plus tard.' }, 429)
  }

  const resultat = validerDemande(brut)
  if (!resultat.ok) return json({ ok: false, erreur: resultat.erreur }, 400)
  const demande = resultat.data

  // On enregistre, puis on prévient par e-mail. Si l'un des deux échoue,
  // l'autre suffit pour ne pas perdre la demande.
  let id: string | null = null
  try {
    id = await enregistrerDemande(demande)
  } catch (e) {
    console.error('[demandes] enregistrement impossible', e)
  }

  let envoye = false
  try {
    envoye = await notifier(id, demande)
  } catch (e) {
    console.error('[demandes] e-mail impossible', e)
  }

  if (!id && !envoye) {
    return json(
      { ok: false, erreur: 'Votre demande n’a pas pu être transmise. Réessayez dans un instant.' },
      503,
    )
  }
  return json({ ok: true })
}
