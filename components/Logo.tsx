// Logo Reboot : une arche (la porte de la Maison) et un soleil bas,
// suivis du mot REBOOT. La couleur suit `currentColor`.

export function Arche({ className, taille = 22 }: { className?: string; taille?: number }) {
  return (
    <svg
      className={className}
      width={(taille * 28) / 36}
      height={taille}
      viewBox="0 0 28 36"
      fill="none"
      aria-hidden="true"
    >
      <path d="M3 35V14.5C3 8.15 7.92 3 14 3s11 5.15 11 11.5V35" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="14" cy="22" r="3.6" fill="currentColor" />
      <path d="M8 35h12" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  )
}

export function Logo({ className, taille = 22 }: { className?: string; taille?: number }) {
  return (
    <span className={`logo ${className ?? ''}`} aria-label="Reboot" role="img">
      <Arche taille={taille} />
      <span className="logo-mot" aria-hidden="true">
        REBOOT
      </span>
    </span>
  )
}
