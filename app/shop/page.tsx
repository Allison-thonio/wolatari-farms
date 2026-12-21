import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { ProductCard } from '@/components/shared/product-card'
import { getProducts } from '@/lib/data'

export const metadata = {
  title: 'Shop',
  description: 'Browse poultry, fish and eggs from Wolatari Multipurpose Farms in Bayelsa. Contact an outlet to confirm current prices and availability.',
}

const categories = [
  { slug: 'all', label: 'All products' },
  { slug: 'poultry', label: 'Poultry' },
  { slug: 'fish', label: 'Fish' },
  { slug: 'eggs', label: 'Eggs' },
]

export default async function ShopPage() {
  const products = await getProducts()

  return (
    <main className="site-shell page-section">
      <div className="page-intro">
        <p className="eyebrow">The Wolatari catalogue</p>
        <h1>Browse what&apos;s <em>on the farm.</em></h1>
        <p>Prices and outlet availability are confirmed by phone or WhatsApp. Items without a listed price are shown as “Call for price”.</p>
      </div>
      <nav className="category-filter" aria-label="Filter products by category">
        {categories.map((category) => (
          <Link key={category.slug} href={category.slug === 'all' ? '/shop' : `/shop/${category.slug}`} aria-current={category.slug === 'all' ? 'page' : undefined}>
            {category.label}
          </Link>
        ))}
      </nav>
      {products.length > 0 ? (
        <div className="product-grid shop-grid">
          {products.map((product) => <ProductCard key={product.slug} product={product} />)}
        </div>
      ) : (
        <div className="empty-catalogue"><p>The catalogue is being updated.</p><Link href="/outlets">Contact an outlet <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
      )}
    </main>
  )
}
