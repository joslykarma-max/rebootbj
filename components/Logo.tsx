// Logo Reboot : lettres noires vernies, « o » en symbole marche/arrêt, barre de chargement
// et vigne fleurie. Image à fond transparent, en trois tailles (public/logo).
// `taille` est la hauteur affichée, en pixels ; elle est réduite d'un cinquième sur téléphone.
// `plaque` pose le logo sur une petite plaque ivoire : à utiliser sur les photos sombres,
// où le noir verni se perdrait.

import type { CSSProperties } from 'react'

const RATIO = 1691 / 656 // largeur / hauteur de l'image recadrée

export function Logo({ className, taille = 44, plaque }: { className?: string; taille?: number; plaque?: boolean }) {
  const largeur = Math.round(taille * RATIO)
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`logo ${plaque ? 'logo-plaque' : ''} ${className ?? ''}`}
      src="/logo/reboot-960.webp"
      srcSet="/logo/reboot-480.webp 480w, /logo/reboot-960.webp 960w, /logo/reboot-1600.webp 1600w"
      sizes={`${largeur}px`}
      width={largeur}
      height={taille}
      alt="Reboot"
      decoding="async"
      style={{ '--h': `${taille}px` } as CSSProperties}
    />
  )
}
