// Logo Reboot : lettres orange vernies, « o » en symbole marche/arrêt, barre de chargement
// et vigne fleurie. Image à fond transparent, en trois tailles (public/logo).
// `taille` est la hauteur affichée, en pixels ; elle est réduite d'un cinquième sur téléphone.
// Posé directement sur la page ou la photo, sans plaque.

import type { CSSProperties } from 'react'

const RATIO = 1414 / 558 // largeur / hauteur de l'image recadrée

export function Logo({ className, taille = 34 }: { className?: string; taille?: number }) {
  const largeur = Math.round(taille * RATIO)
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`logo ${className ?? ''}`}
      src="/logo/reboot-960.webp"
      srcSet="/logo/reboot-480.webp 480w, /logo/reboot-960.webp 960w, /logo/reboot-1414.webp 1414w"
      sizes={`${largeur}px`}
      width={largeur}
      height={taille}
      alt="Reboot"
      decoding="async"
      style={{ '--h': `${taille}px` } as CSSProperties}
    />
  )
}
