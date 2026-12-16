import type { NextConfig } from 'next'

const config: NextConfig = {
  // Les adresses de l'ancien site renvoient vers la nouvelle Maison.
  async redirects() {
    return [
      { source: '/bientot', destination: '/', permanent: true },
      { source: '/bienvenue', destination: '/', permanent: true },
      { source: '/espace/:chemin*', destination: '/lieux', permanent: true },
    ]
  },
}

export default config
