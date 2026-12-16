import type { MetadataRoute } from 'next'
import { LIEUX } from '@/lib/lieux'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/lieux', ...LIEUX.map((l) => `/lieux/${l.slug}`), '/commander', '/offrir', '/groupe', '/contact']
  return pages.map((p) => ({
    url: `https://rebootbj.com${p}`,
    changeFrequency: 'monthly',
    priority: p === '' ? 1 : p.startsWith('/lieux/') ? 0.8 : 0.7,
  }))
}
