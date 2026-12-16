# Reboot

Le site de la Maison Reboot à Cotonou : rebootbj.com.
L'ancienne version (v1) est archivée sous le tag `archive-v1`.

## Pages

| Adresse | Contenu |
|---|---|
| `/` | L'ouverture : la marche, puis le jardin qui fleurit (appui maintenu) |
| `/lieux` | Les six lieux, avec la marche entre eux (`/lieux#cadeau` ouvre directement un lieu) |
| `/commander` | Demande sur mesure, une question par écran (`?experience=soir-a-deux` présélectionne) |
| `/offrir` | Cadeau : destinataire, occasion, moment, message, enveloppe |
| `/groupe` | Être prévenu de la prochaine grande table |
| `/contact` | Message libre |
| `/dashboard` | Les demandes reçues, réservé aux administrateurs |

## Lancer en local

```sh
npm install
cp .env.example .env.local   # puis remplir les valeurs
npm run dev
```

## Où arrivent les demandes

`POST /api/demandes` vérifie la demande, l'enregistre dans Firestore (collection `demandes`)
et envoie un e-mail avec [Resend](https://resend.com). Si l'un des deux échoue, l'autre suffit.

Variables à régler sur Vercel (Settings → Environment Variables) :

- `RESEND_API_KEY` : clé d'API Resend
- `NOTIFY_EMAIL` : adresse(s) qui reçoivent les demandes
- `MAIL_FROM` : expéditeur, une fois `rebootbj.com` vérifié chez Resend

## Accès au dashboard

Un compte Google a accès au dashboard s'il existe un document `admins/{uid}` dans Firestore.
Pour ajouter quelqu'un : il se connecte une fois sur `/dashboard`, puis dans la console Firebase
(Authentication) on copie son UID et on crée le document `admins/<UID>` (Firestore).

## Règles Firestore

Les règles sont dans `firestore.rules`. Pour les publier :

```sh
firebase deploy --only firestore:rules
```
