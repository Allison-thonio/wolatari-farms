import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ProductCard } from '@/components/shared/product-card'
import { getProducts } from '@/lib/data'

const categoryLabels = {
  poultry: 'Poultry',
  fish: 'Fish',
  eggs: 'Eggs',
} as const

type Category = keyof typeof categoryLabels

export const dynamicParams = false

export function generateStaticParams() {
  return Object.keys(categoryLabels).map((category) => ({ category }))
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params
  if (!Object.hasOwn(categoryLabels, category)) return { title: 'Shop' }
  const title = categoryLabels[category as Category]
  return {
    title,
    description: `Browse ${title.toLowerCase()} from Wolatari Multipurpose Farms. Contact an outlet to confirm price and availability.`,
    alternates: { canonical: `/shop/${category}` },
  }
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params
  if (!Object.hasOwn(categoryLabels, category)) notFound()

  const selectedCategory = category as Category
  const products = (await getProducts()).filter((product) => product.data.category === selectedCategory)

  return (
    <main className="site-shell page-section">
      <div className="breadcrumb"><Link href="/shop">Shop</Link><span aria-hidden="true">/</span><span>{categoryLabels[selectedCategory]}</span></div>
      <div className="page-intro compact-intro">
        <p className="eyebrow">Wolatari catalogue</p>
        <h1>{categoryLabels[selectedCategory]} from <em>our farm.</em></h1>
        <p>Ask an outlet to confirm current availability, format and price.</p>
      </div>
      <div className="category-filter" aria-label="Product categories">
        <Link href="/shop">All products</Link>
        {Object.entries(categoryLabels).map(([slug, label]) => (
          <Link key={slug} href={`/shop/${slug}`} aria-current={slug === selectedCategory ? 'page' : undefined}>{label}</Link>
        ))}
      </div>
      {products.length > 0 ? (
        <div className="product-grid shop-grid">{products.map((product) => <ProductCard key={product.slug} product={product} />)}</div>
      ) : (
        <div className="empty-catalogue"><p>No products are listed in this category yet.</p><Link href="/outlets">Ask an outlet</Link></div>
      )}
    </main>
  )
}
