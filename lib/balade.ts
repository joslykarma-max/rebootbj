// La marche entre deux lieux.
//
// Le personnage vient d'une planche de 91 images (12 par ligne, 120 × 270 px) :
//   0–33  il pivote du dos vers le profil et fait ses premiers pas ;
//   34–54 un pas complet, qui boucle sans à-coup (l'image 55 ressemble à la 34) ;
//   55–90 derniers pas, puis il se retourne face au lieu.
//
// Deux défauts de la planche sont corrigés à l'affichage :
//   - certaines images ont été réduites pour tenir dans leur case (jusqu'à −20 %) :
//     ECHELLE leur rend leur taille ;
//   - chaque image était centrée sur sa silhouette : TETE donne la position de la tête,
//     qui sert de repère fixe, pour que le corps ne glisse plus d'avant en arrière.
//
// Les jambes sont pilotées par la distance parcourue : chaque pas fait défiler le décor
// d'exactement une longueur de pas, donc les pieds ne patinent pas.

import { LIEUX } from './lieux'

const COL = 12
const L = 120
const H = 270
const PIEDS = 263 // ligne des pieds dans chaque case
const TAILLE = 257 // hauteur du personnage (tête → pieds) dans une case non réduite

// Mesurées sur la planche (voir commentaire ci-dessus).
const ECHELLE = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.004, 1.028, 1.032, 1.028, 1.02, 1.004, 1, 1, 1.004, 1, 1, 1, 1, 1, 1, 1, 1.004, 1, 1, 1, 1, 1, 1.004, 1.103, 1.152, 1.195, 1.23, 1.248, 1.254, 1.248, 1.236, 1.212, 1.147, 1.103, 1.066, 1.062, 1.012, 1, 1, 1, 1.004, 1, 1.045, 1.089, 1.137, 1.122, 1.127, 1.142, 1.137, 1.142, 1.132, 1.122, 1.103, 1.071, 1.049, 1.032, 1.045, 1.062, 1.066, 1.04, 1.012, 1, 1, 1, 1, 1, 1, 1.004, 1, 1, 1, 1.004, 1]
const TETE = [59.2, 59.1, 59.4, 59, 58.5, 58.1, 57.5, 57.6, 57.9, 58, 58.3, 59.1, 59.6, 60.5, 60.8, 59.4, 57.9, 55.8, 54.6, 54.8, 58.1, 60, 62, 65.6, 66.8, 70.3, 75.8, 78.1, 79.8, 84.1, 85.4, 85.1, 83.1, 82.3, 81.2, 77.8, 74.8, 73.7, 68.9, 63.6, 58.4, 52.5, 53, 53.6, 57.8, 60.1, 62.2, 67.4, 70.2, 72.5, 76, 77.7, 78.6, 83.5, 87.8, 88, 82.1, 79.3, 77.1, 65.7, 60.1, 54.2, 47.9, 46.2, 47.9, 54.1, 56.9, 59.6, 65.8, 68.2, 71.3, 76.5, 80.7, 82.8, 83.1, 82.1, 80.9, 78.1, 76, 74.1, 68.6, 65.8, 63.1, 59.3, 58, 56.1, 52.9, 51.2, 49.8, 50.7, 53.1]

// Rythme et géométrie de la marche.
const IPS = 48 // images par seconde pour le demi-tour et l'arrivée
const PAS = 0.37 // longueur d'un pas, en hauteurs de corps
const VITESSE = (IPS / 21) * PAS // ≈ 0,85 hauteur de corps par seconde, une marche franche
const ECART = 0.62 // distance entre deux décors, en largeur de décor
const DEPART_MARCHE = 14 // le décor commence à défiler à cette image
const FIN_MARCHE = 80 // et s'arrête à celle-ci
const ATTENTE = 0.18 // secondes immobiles au début, le temps du fondu
const ZOOM = 0.05 // la caméra s'approche à peine au milieu du trajet

const ease = (x: number) => x * x * (3 - 2 * x)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

// Attend qu'une image soit téléchargée ; échoue seulement si elle est introuvable.
// decode() sert à éviter une saccade au premier dessin : certains Safari le refusent sur une
// image pourtant chargée (mémoire chargée), ce qui ne doit pas annuler la marche.
async function prete(im: HTMLImageElement) {
  if (!im.complete) {
    await new Promise<void>((ok) => {
      im.addEventListener('load', () => ok(), { once: true })
      im.addEventListener('error', () => ok(), { once: true })
    })
  }
  if (!im.naturalWidth) throw new Error(`image introuvable : ${im.src}`)
  await im.decode().catch(() => {})
}

/**
 * Appelé à chaque image de la marche : `position` va de `de` à `vers` (fractions comprises),
 * `pas` est l'écart en pixels entre deux décors. Le décor du lieu i est décalé de
 * (i − position) × pas : un élément décalé d'autant défile exactement avec lui.
 */
export type Suivre = (position: number, pas: number) => void

export type Balade = {
  demarrer(de: number, vers: number, fini: () => void, suivre?: Suivre): void
  /** Efface la marche en fondu (fin normale). */
  estomper(): void
  /** Coupe la marche tout de suite. */
  arreter(): void
}

export function creerBalade(toile: HTMLCanvasElement): Balade {
  const ctx = toile.getContext('2d')
  const charger = (src: string) => {
    const im = new Image()
    im.src = src
    return im
  }
  const decors = LIEUX.map((_, i) => charger(`/balade/${i}.webp`))
  const photos = LIEUX.map((_, i) => `/lieux/${i}.webp`)
  const pantin = charger('/balade/marche.webp')
  let ticket = 0
  let raf = 0
  let minuterie = 0

  /** Hauteur du corps (en fraction de l'image) à une position donnée entre deux lieux. */
  const hauteurCorps = (position: number) => {
    const i = Math.min(LIEUX.length - 1, Math.floor(position))
    const j = Math.min(LIEUX.length - 1, i + 1)
    return mix(LIEUX[i].ancre[2], LIEUX[j].ancre[2], position - i)
  }

  function arreter() {
    ticket++
    cancelAnimationFrame(raf)
    clearTimeout(minuterie)
    toile.hidden = true
    toile.style.opacity = ''
  }

  function estomper() {
    const course = ticket
    cancelAnimationFrame(raf)
    toile.style.opacity = '0'
    clearTimeout(minuterie)
    minuterie = window.setTimeout(() => {
      if (course === ticket) {
        toile.hidden = true
        toile.style.opacity = ''
      }
    }, 320)
  }

  async function demarrer(de: number, vers: number, fini: () => void, suivre?: Suivre) {
    const course = ++ticket
    clearTimeout(minuterie)
    if (!ctx || de === vers) return fini()
    const sens = Math.sign(vers - de)
    const bas = Math.min(de, vers)
    const haut = Math.max(de, vers)
    try {
      const arrivee = new Image()
      arrivee.src = photos[vers]
      await Promise.all([prete(pantin), prete(arrivee), ...decors.slice(Math.max(0, bas - 1), haut + 2).map(prete)])
    } catch {
      if (course === ticket) fini()
      return
    }
    if (course !== ticket) return

    const ratio = decors[de].naturalWidth / decors[de].naturalHeight

    // Distance réelle à parcourir, en hauteurs de corps : le corps change de taille d'un décor
    // à l'autre, on additionne donc par petits morceaux. `cumul` sert ensuite à retrouver
    // la position dans le décor à partir de la distance parcourue.
    const N = 120
    const cumul = [0]
    for (let k = 1; k <= N; k++) {
      const p = mix(de, vers, (k - 0.5) / N)
      cumul.push(cumul[k - 1] + (ECART * ratio) / hauteurCorps(p) / N)
    }
    const distance = cumul[N]
    const positionA = (d: number) => {
      let k = 1
      while (k < N && cumul[k] < d) k++
      const f = (d - cumul[k - 1]) / (cumul[k] - cumul[k - 1] || 1)
      return mix(de, vers, (k - 1 + Math.max(0, Math.min(1, f))) / N)
    }

    // Calendrier : départ (images 0–33), boucle de pas, arrivée (images 55–90).
    const tA = 34 / IPS
    const tAccel = (34 - DEPART_MARCHE) / IPS
    const dA = (VITESSE * tAccel) / 2
    const tDecel = (FIN_MARCHE - 55) / IPS
    const dC = (VITESSE * tDecel) / 2
    const dB = Math.max(PAS, distance - dA - dC)
    const nPas = Math.max(1, Math.round(dB / PAS))
    const tB = dB / VITESSE
    const tC = 36 / IPS
    const total = ATTENTE + tA + tB + tC

    // Distance parcourue (hauteurs de corps) et image du personnage à l'instant t.
    const etat = (t: number): [number, number] => {
      t -= ATTENTE
      if (t < 0) return [0, 0]
      if (t < tA) {
        const image = Math.min(33, Math.floor(t * IPS))
        const tm = t - DEPART_MARCHE / IPS
        return [tm > 0 ? (VITESSE * tm * tm) / (2 * tAccel) : 0, image]
      }
      t -= tA
      if (t < tB) {
        const d = VITESSE * t
        return [dA + d, 34 + (Math.floor((d / dB) * nPas * 21) % 21)]
      }
      t -= tB
      const image = Math.min(90, 55 + Math.floor(t * IPS))
      const tm = Math.min(t, tDecel)
      return [dA + dB + VITESSE * tm - (VITESSE * tm * tm) / (2 * tDecel), image]
    }

    const debut = performance.now()
    let premier = true
    toile.style.opacity = '0'
    toile.hidden = false

    const peindre = (maintenant: number) => {
      if (course !== ticket) return
      const w = toile.clientWidth
      const h = toile.clientHeight
      const dpr = Math.min(devicePixelRatio, 2)
      if (toile.width !== Math.round(w * dpr) || toile.height !== Math.round(h * dpr)) {
        toile.width = Math.round(w * dpr)
        toile.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.imageSmoothingQuality = 'high'
      ctx.fillStyle = '#15140f'
      ctx.fillRect(0, 0, w, h)

      const t = Math.min(total, (maintenant - debut) / 1000)
      const [parcouru, image] = etat(t)
      const d = Math.min(distance, parcouru)
      const position = positionA(d)
      const section = Math.min(LIEUX.length - 2, Math.floor(position))
      const fraction = position - section
      const zoom = 1 + ZOOM * Math.sin(Math.PI * ease(t / total)) ** 2

      // Même cadrage que l'image du lieu (object-fit: cover), puis le léger zoom.
      const base = Math.max(w, h * ratio)
      const largeur = base * zoom
      const hauteur = largeur / ratio
      const y0 = (h - hauteur) / 2
      const x0 = (w - largeur) / 2
      const pas = ECART * largeur
      suivre?.(position, pas)

      decors.forEach((im, i) => {
        const x = x0 + (i - position) * pas
        if (im.naturalWidth && x < w && x + largeur > 0) ctx.drawImage(im, x, y0, largeur, hauteur)
      })

      // Repère du personnage : tête (horizontal) et pieds (vertical), pris sur les deux lieux voisins.
      const a = LIEUX[section].ancre
      const b = LIEUX[section + 1].ancre
      const teteX = x0 + mix(a[0], b[0], fraction) * largeur
      const piedsY = y0 + mix(a[1], b[1], fraction) * hauteur
      const corps = hauteurCorps(position) * hauteur
      const k = (corps / TAILLE) * ECHELLE[image]

      ctx.save()
      ctx.translate(teteX, piedsY)
      ctx.fillStyle = 'rgba(24,20,17,.2)'
      ctx.beginPath()
      ctx.ellipse(0, -corps * 0.008, corps * 0.14, corps * 0.025, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.scale(sens, 1)
      ctx.drawImage(pantin, (image % COL) * L, Math.floor(image / COL) * H, L, H, -TETE[image] * k, -PIEDS * k, L * k, H * k)
      ctx.restore()

      if (premier) {
        // Premier dessin fait : on peut faire apparaître la toile en fondu.
        premier = false
        requestAnimationFrame(() => {
          if (course === ticket) toile.style.opacity = '1'
        })
      }
      if (t >= total) fini()
      else raf = requestAnimationFrame(peindre)
    }
    raf = requestAnimationFrame(peindre)
  }

  return { demarrer, estomper, arreter }
}
