// La marche entre deux lieux : les décors défilent côte à côte,
// le personnage (planche de 91 images, 12 par ligne, 120 × 270 px) pivote,
// marche de profil, puis se retourne face au nouveau lieu.

import { LIEUX } from './lieux'

const COLONNES = 12
const LARGEUR = 120
const HAUTEUR = 270
const ease = (x: number) => x * x * (3 - 2 * x)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

export type Balade = {
  demarrer(de: number, vers: number, fini: () => void): void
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
  const pantin = charger('/balade/marche.webp')
  const dernier = LIEUX.length - 1
  let ticket = 0
  let raf = 0

  function arreter() {
    ticket++
    cancelAnimationFrame(raf)
    toile.hidden = true
  }

  async function demarrer(de: number, vers: number, fini: () => void) {
    const course = ++ticket
    if (!ctx) return fini()
    const sens = Math.sign(vers - de)
    const distance = Math.abs(vers - de)
    const utiles = decors.slice(Math.max(0, Math.min(de, vers) - 1), Math.min(LIEUX.length, Math.max(de, vers) + 2))
    try {
      await Promise.all([pantin, ...utiles].map((im) => im.decode()))
    } catch {
      if (course === ticket) fini()
      return
    }
    if (course !== ticket) return

    const debut = performance.now()
    const duree = 4400 + 2200 * (distance - 1)

    const peindre = (maintenant: number) => {
      if (course !== ticket) return
      const w = toile.clientWidth
      const h = toile.clientHeight
      const dpr = Math.min(devicePixelRatio, 1.5)
      if (toile.width !== Math.round(w * dpr) || toile.height !== Math.round(h * dpr)) {
        toile.width = Math.round(w * dpr)
        toile.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = '#15140f'
      ctx.fillRect(0, 0, w, h)

      const t = Math.min(1, (maintenant - debut) / duree)
      const trajet = Math.min(1, Math.max(0, (t - 0.09) / 0.8))
      const position = de + (vers - de) * ease(trajet)
      const section = Math.floor(position)
      const suivant = Math.min(dernier, section + 1)
      const fraction = position - section
      const proche = Math.sin(Math.PI * t) ** 2 // léger zoom au milieu de la marche
      const ratio = decors[de].naturalWidth / decors[de].naturalHeight

      // Même cadrage que l'image du lieu (object-fit: cover).
      const base = Math.max(w, h * ratio)
      const largeur = base * (1 + 0.19 * proche)
      const hauteur = largeur / ratio
      const haut = (h - hauteur) / 2
      // Les décors voisins se chevauchent d'un cinquième : leurs bords partagent le même sol.
      const pas = 0.8 * largeur

      ctx.save()
      ctx.beginPath()
      ctx.rect(0, Math.max(0, haut), w, Math.min(hauteur, h))
      ctx.clip()
      decors.forEach((im, i) => {
        const x = (w - largeur) / 2 + (i - position) * pas
        if (im.naturalWidth && x < w && x + largeur > 0) ctx.drawImage(im, x, haut, largeur, hauteur)
      })

      const a = LIEUX[section].ancre
      const b = LIEUX[suivant].ancre
      const corps = hauteur * (mix(a[2], b[2], fraction) + proche * 0.12)
      const piedsX = (w - largeur) / 2 + mix(a[0], b[0], fraction) * largeur
      const piedsY = haut + mix(a[1], b[1], fraction) * hauteur

      // Images 0–24 : demi-tour ; 25–64 : marche en boucle ; 66–90 : face au lieu.
      let image: number
      if (t < 0.19) image = Math.floor((t / 0.19) * 25)
      else if (t > 0.84) image = 66 + Math.min(24, Math.floor(((t - 0.84) / 0.16) * 25))
      else image = 25 + (Math.floor(((maintenant - debut) / 1000) * 18) % 40)

      const echelle = corps / 260
      ctx.save()
      ctx.translate(piedsX, piedsY)
      ctx.scale(sens, 1)
      ctx.fillStyle = 'rgba(24,20,17,.19)'
      ctx.beginPath()
      ctx.ellipse(0, -1, corps * 0.13, corps * 0.023, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.drawImage(
        pantin,
        (image % COLONNES) * LARGEUR,
        Math.floor(image / COLONNES) * HAUTEUR,
        LARGEUR,
        HAUTEUR,
        -60 * echelle,
        -265 * echelle,
        LARGEUR * echelle,
        HAUTEUR * echelle,
      )
      ctx.restore()
      ctx.restore()

      toile.hidden = false
      if (t === 1) fini()
      else raf = requestAnimationFrame(peindre)
    }
    raf = requestAnimationFrame(peindre)
  }

  return { demarrer, arreter }
}
