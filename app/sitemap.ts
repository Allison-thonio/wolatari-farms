import type { MetadataRoute } from 'next'
import { getOutlets, getProducts } from '@/lib/data'
import { getSiteUrl } from '@/lib/site'

const CATEGORIES = ['poultry', 'fish', 'eggs'] as const

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl().origin
  const [products, outlets] = await Promise.all([getProducts(), getOutlets()])

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/shop`, changeFrequency: 'weekly', priority: 0.9 },
    ...CATEGORIES.map((category) => ({
      url: `${baseUrl}/shop/${category}`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    { url: `${baseUrl}/outlets`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/order`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
  ]

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${baseUrl}/shop/${product.data.category}/${product.slug}`,
    changeFrequency: 'weekly',
    priority: 0.7,
  }))

  const outletRoutes: MetadataRoute.Sitemap = outlets.map((outlet) => ({
    url: `${baseUrl}/outlets/${outlet.slug}`,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  return [...staticRoutes, ...productRoutes, ...outletRoutes]
}
