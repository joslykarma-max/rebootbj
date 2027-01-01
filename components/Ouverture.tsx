'use client'

// L'ouverture : le personnage marche sur fond blanc, puis se pose.
// Au survol, une fleur s'ouvre sous le curseur. Un appui maintenu fait
// grandir le jardin ; relâché trop tôt, il se retire. Une fois fleuri,
// on entre dans la Maison (/lieux).

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Logo } from './Logo'
import s from './Ouverture.module.css'

type Phase = 'marche' | 'bloque' | 'pause' | 'jardin'
type Fleur = { x: number; y: number; temps: number; rot: number; k: number; croissance?: number; depart?: number }

const DUREE_APPUI = 2200
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const ease = (x: number) => x * x * (3 - 2 * x)

// Sur téléphone, un appui long ouvre sinon la loupe, la sélection ou le menu
// « Copier / Rechercher » au lieu de faire fleurir. Les pointer events restent actifs.
const sansMenu = (e: Event) => e.preventDefault()
const tactile = (el: HTMLElement | null) => {
  if (!el) return
  el.addEventListener('touchstart', sansMenu, { passive: false })
  el.addEventListener('contextmenu', sansMenu)
  return () => {
    el.removeEventListener('touchstart', sansMenu)
    el.removeEventListener('contextmenu', sansMenu)
  }
}

export default function Ouverture() {
  const router = useRouter()
  const [phase, setPhase] = useState<Phase>('marche')
  const phaseRef = useRef<Phase>('marche')
  const video = useRef<HTMLVideoElement>(null)
  const toile = useRef<HTMLCanvasElement>(null)
  const jauge = useRef<HTMLDivElement>(null)
  const geste = useRef({ tenir: () => {}, lacher: () => {} })

  const changer = (p: Phase) => {
    phaseRef.current = p
    setPhase(p)
  }

  // La marche d'ouverture, puis la pose.
  useEffect(() => {
    router.prefetch('/lieux')
    for (const src of ['/ouverture/repos.jpg', '/ouverture/silhouette.webp', '/lieux/0.webp']) {
      new Image().src = src
    }
    const v = video.current
    const poser = () => {
      if (phaseRef.current === 'marche' || phaseRef.current === 'bloque') changer('pause')
    }
    if (!v || v.ended || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      poser()
      return
    }
    v.addEventListener('ended', poser)
    v.addEventListener('error', poser)
    v.play().catch(() => {
      if (phaseRef.current === 'marche') changer('bloque')
    })
    // Réseau lent : on ne fait pas attendre le visiteur devant une image fixe.
    const siToujoursEnMarche = () => {
      if (phaseRef.current === 'marche') changer('pause')
    }
    const pasDemarree = setTimeout(() => {
      if (v.currentTime === 0) siToujoursEnMarche()
    }, 6000)
    const tropLongue = setTimeout(siToujoursEnMarche, 16000)
    return () => {
      clearTimeout(pasDemarree)
      clearTimeout(tropLongue)
      v.removeEventListener('ended', poser)
      v.removeEventListener('error', poser)
    }
  }, [router])

  // Pendant la pause (vidéo finie), on charge déjà la première marche de /lieux :
  // les poses du personnage, les décors de la Maison à « Un soir à deux », la photo d'arrivée.
  useEffect(() => {
    if (phase !== 'pause') return
    for (const src of ['/balade/marche.webp', '/balade/0.webp', '/balade/1.webp', '/balade/2.webp', '/lieux/1.webp']) {
      new Image().src = src
    }
  }, [phase])

  // Le jardin, dessiné sur la toile.
  useEffect(() => {
    const cv = toile.current
    const c = cv?.getContext('2d')
    if (!cv || !c) return

    let w = 0
    let h = 0
    const redim = () => {
      w = innerWidth
      h = innerHeight
      const d = Math.min(devicePixelRatio, 2)
      cv.width = w * d
      cv.height = h * d
      c.setTransform(d, 0, 0, d, 0, 0)
    }
    redim()
    addEventListener('resize', redim)

    const images = Array.from({ length: 6 }, (_, i) => {
      const im = new Image()
      im.src = `/fleurs/${i}.webp`
      return im
    })

    // 165 graines disposées en spirale (angle d'or), regroupées par massifs.
    const graines = Array.from({ length: 165 }, (_, i) => {
      const angle = i * 2.39996 + (Math.random() - 0.5) * 0.12
      const rayon = Math.sqrt((i + 0.5) / 165)
      const massif = Math.floor((Math.sin(angle * 3 + rayon * 8) + 1) * 2.5)
      return {
        angle,
        rayon,
        k: i % 4 === 0 ? i % 6 : massif,
        taille: 0.065 + Math.random() * 0.09,
        rot: (Math.random() - 0.5) * 1.5,
      }
    })

    let tenu: number | null = null
    let charge = 0
    let precedent = 0
    let fin = 0
    let sorti = false
    let curseur: Fleur | null = null
    let envolees: Fleur[] = []
    let survol = 0
    let raf = 0

    const fleur = (x: number, y: number, larg: number, rot: number, k: number, croissance: number) => {
      const im = images[k]
      if (croissance <= 0 || !im.naturalWidth) return
      const t = larg * croissance
      c.save()
      c.translate(x, y)
      c.rotate(rot + (1 - croissance) * 0.24)
      c.drawImage(im, -t / 2, -t / 2, t, t)
      c.restore()
    }

    const jardin = (t: number) => {
      const rx = Math.min(w * 0.46, h * 0.6)
      const ry = Math.min(h * 0.34, w * 0.47)
      for (const g of graines) {
        const croissance = clamp((charge - g.rayon * 0.81) / 0.19)
        if (!croissance) continue
        fleur(
          w * 0.5 + Math.cos(g.angle) * rx * g.rayon,
          h * 0.43 + Math.sin(g.angle) * ry * g.rayon,
          Math.min(83, rx * g.taille + 9),
          g.rot,
          g.k,
          ease(croissance),
        )
      }
      envolees = envolees.filter((f) => t - (f.depart ?? 0) < 650)
      for (const f of envolees) {
        fleur(f.x, f.y, 48, f.rot, f.k, (f.croissance ?? 1) * ease(clamp(1 - (t - (f.depart ?? 0)) / 650)))
      }
      if (curseur && phaseRef.current === 'pause' && tenu === null) {
        fleur(curseur.x, curseur.y, 48, curseur.rot, curseur.k, ease(clamp((t - curseur.temps) / 190)))
      }
    }

    const boucle = (t: number) => {
      c.clearRect(0, 0, w, h)
      const delta = Math.min(70, Math.max(0, t - precedent))
      precedent = t
      if (phaseRef.current === 'pause') {
        charge = tenu === null ? Math.max(0, charge - delta / 650) : clamp((t - tenu) / DUREE_APPUI)
        if (jauge.current) jauge.current.style.transform = `scaleX(${charge})`
        if (charge >= 1) {
          changer('jardin')
          tenu = null
          curseur = null
          fin = t + 1100
        }
      }
      jardin(t)
      if (phaseRef.current === 'jardin' && t > fin && !sorti) {
        sorti = true
        router.push('/lieux')
      }
      raf = requestAnimationFrame(boucle)
    }
    raf = requestAnimationFrame(boucle)

    const tenir = () => {
      if (phaseRef.current === 'pause' && tenu === null) tenu = performance.now() - charge * DUREE_APPUI
    }
    const lacher = () => {
      tenu = null
    }
    const retirer = () => {
      if (!curseur) return
      const maintenant = performance.now()
      envolees.push({ ...curseur, depart: maintenant, croissance: ease(clamp((maintenant - curseur.temps) / 190)) })
      curseur = null
    }
    geste.current = { tenir, lacher }

    const appui = (e: PointerEvent) => {
      if (e.button !== 0 || phaseRef.current !== 'pause') return
      cv.setPointerCapture(e.pointerId)
      retirer()
      tenir()
    }
    const mouvement = (e: PointerEvent) => {
      if (phaseRef.current !== 'pause' || tenu !== null) return
      if (!curseur || Math.hypot(e.clientX - curseur.x, e.clientY - curseur.y) > 24) {
        retirer()
        curseur = {
          x: e.clientX,
          y: e.clientY,
          temps: performance.now() - 52,
          rot: (Math.random() - 0.5) * 1.3,
          k: survol++ % 6,
        }
      }
    }
    cv.addEventListener('pointerdown', appui)
    cv.addEventListener('pointerup', lacher)
    cv.addEventListener('pointercancel', lacher)
    cv.addEventListener('pointermove', mouvement)
    cv.addEventListener('pointerleave', retirer)
    addEventListener('blur', lacher)
    const sansTactile = tactile(cv)

    return () => {
      sansTactile?.()
      cancelAnimationFrame(raf)
      removeEventListener('resize', redim)
      removeEventListener('blur', lacher)
      cv.removeEventListener('pointerdown', appui)
      cv.removeEventListener('pointerup', lacher)
      cv.removeEventListener('pointercancel', lacher)
      cv.removeEventListener('pointermove', mouvement)
      cv.removeEventListener('pointerleave', retirer)
    }
  }, [router])

  const enMarche = phase === 'marche' || phase === 'bloque'

  return (
    <main className={s.page}>
      {enMarche ? (
        <video
          ref={video}
          className={s.scene}
          muted
          autoPlay
          playsInline
          preload="auto"
          poster="/ouverture/ouverture.jpg"
          src="/ouverture/ouverture.mp4"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={s.scene} src="/ouverture/repos.jpg" alt="" />
      )}
      <canvas ref={toile} className={s.toile} aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.silhouette} src="/ouverture/silhouette.webp" alt="" hidden={enMarche} />

      <header className={s.entete}>
        <Logo taille={48} plaque />
      </header>

      {phase === 'bloque' && (
        <button
          className={`bouton ${s.lancer}`}
          onClick={() =>
            video.current
              ?.play()
              .then(() => changer('marche'))
              .catch(() => changer('pause'))
          }
        >
          Commencer la marche
        </button>
      )}

      {phase === 'pause' && (
        <section className={s.intro}>
          <h1>Prenez une pause</h1>
          <button
            ref={tactile}
            className={s.geste}
            onPointerDown={(e) => {
              if (e.button !== 0) return
              e.currentTarget.setPointerCapture(e.pointerId)
              geste.current.tenir()
            }}
            onPointerUp={() => geste.current.lacher()}
            onPointerCancel={() => geste.current.lacher()}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault()
                geste.current.tenir()
              }
            }}
            onKeyUp={() => geste.current.lacher()}
            onContextMenu={(e) => e.preventDefault()}
          >
            Maintenez pour fleurir le jardin
          </button>
          <div className={s.jauge} aria-hidden="true">
            <div ref={jauge} />
          </div>
        </section>
      )}

      <Link className={s.passer} href="/lieux">
        Passer l’introduction
      </Link>
    </main>
  )
}
