import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/lieux', '/commander', '/offrir', '/groupe', '/contact'].map((p) => ({
    url: `https://rebootbj.com${p}`,
    changeFrequency: 'monthly',
    priority: p === '' ? 1 : 0.7,
  }))
}
