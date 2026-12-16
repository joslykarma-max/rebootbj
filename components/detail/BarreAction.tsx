'use client'

// Une barre discrète en bas de l'écran, avec l'action du lieu.
// Elle apparaît quand le décor du haut est passé, et s'efface quand l'appel final est visible,
// pour ne jamais doubler un bouton déjà à l'écran.

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Lien } from '@/lib/offres'
import s from './Detail.module.css'

export function BarreAction({ titre, action }: { titre: string; action: Lien }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const haut = document.getElementById('detail-haut')
    const fin = document.getElementById('detail-fin')
    if (!haut || !fin || !('IntersectionObserver' in window)) return
    const vus = new Map<Element, boolean>([
      [haut, true],
      [fin, false],
    ])
    const obs = new IntersectionObserver(
      (entrees) => {
        for (const e of entrees) vus.set(e.target, e.isIntersecting)
        setVisible(!vus.get(haut) && !vus.get(fin))
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    obs.observe(haut)
    obs.observe(fin)
    return () => obs.disconnect()
  }, [])

  return (
    <div className={`${s.barre} ${visible ? s.barreVisible : ''}`} aria-hidden={!visible} inert={!visible}>
      <span className={s.barreTitre}>{titre}</span>
      <Link className="bouton" href={action.href} tabIndex={visible ? undefined : -1}>
        {action.court ?? action.libelle}
      </Link>
    </div>
  )
}
