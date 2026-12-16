import { EXPERIENCES, TYPES, lignesDemande, type DemandeEntrante } from '../demandes'

// Envoi de l'e-mail de notification avec Resend (https://resend.com).
// Réglages (sur Vercel et dans .env.local) :
//   RESEND_API_KEY  clé d'API Resend
//   NOTIFY_EMAIL    adresse(s) qui reçoivent les demandes, séparées par des virgules
//   MAIL_FROM       expéditeur, ex. « Reboot <demandes@rebootbj.com> » (domaine vérifié chez Resend)
// Sans MAIL_FROM, Resend n'autorise l'envoi qu'à l'adresse du compte Resend.

const SITE = 'https://rebootbj.com'

function echapper(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

function sujet(d: DemandeEntrante) {
  const quoi = d.experience && d.type === 'commande' ? EXPERIENCES[d.experience] : TYPES[d.type]
  const qui = d.type === 'cadeau' && d.destinataire ? `pour ${d.destinataire}` : d.nom ?? d.telephone ?? d.email ?? ''
  return `Nouvelle demande · ${quoi}${qui ? ' · ' + qui : ''}`
}

function html(id: string | null, d: DemandeEntrante) {
  const lignes = lignesDemande(d)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 16px 8px 0;color:#6e6a62;vertical-align:top;white-space:nowrap">${echapper(k)}</td>` +
        `<td style="padding:8px 0;color:#24231f;white-space:pre-wrap">${echapper(v)}</td></tr>`,
    )
    .join('')
  const lien = id
    ? `<p style="margin:28px 0 0"><a href="${SITE}/dashboard?d=${id}" style="background:#b66e45;color:#fff;text-decoration:none;padding:12px 22px;border-radius:40px;display:inline-block">Ouvrir dans le dashboard</a></p>`
    : `<p style="margin:28px 0 0;color:#8e5232">Attention : cette demande n’a pas pu être enregistrée dans le dashboard. Elle n’existe que dans cet e-mail.</p>`
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#f7f2ea;padding:32px 16px;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5">
<div style="max-width:560px;margin:0 auto;background:#fffdf9;border:1px solid #e8dfd1;padding:32px">
<p style="margin:0 0 4px;letter-spacing:.2em;font-size:12px;color:#8e5232">REBOOT</p>
<h1 style="margin:0 0 20px;font-family:Georgia,serif;font-weight:normal;font-size:26px;color:#1d2639">${echapper(sujet(d).replace('Nouvelle demande · ', ''))}</h1>
<table style="border-collapse:collapse;width:100%">${lignes}</table>${lien}
</div></body></html>`
}

function texteBrut(id: string | null, d: DemandeEntrante) {
  const corps = lignesDemande(d).map(([k, v]) => `${k} : ${v}`).join('\n')
  return `${sujet(d)}\n\n${corps}\n\n${id ? `${SITE}/dashboard?d=${id}` : 'Non enregistrée dans le dashboard.'}`
}

/** Renvoie true si l'e-mail est parti, false s'il n'est pas configuré. Lève une erreur en cas d'échec. */
export async function notifier(id: string | null, d: DemandeEntrante): Promise<boolean> {
  const cle = process.env.RESEND_API_KEY
  const a = process.env.NOTIFY_EMAIL?.split(',').map((s) => s.trim()).filter(Boolean)
  if (!cle || !a?.length) return false

  const rep = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.MAIL_FROM || 'Reboot <onboarding@resend.dev>',
      to: a,
      reply_to: d.email || undefined,
      subject: sujet(d),
      html: html(id, d),
      text: texteBrut(id, d),
    }),
  })
  if (!rep.ok) throw new Error(`Resend ${rep.status} : ${await rep.text()}`)
  return true
}
