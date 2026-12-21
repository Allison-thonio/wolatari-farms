import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Check, MessageCircle } from 'lucide-react'
import { PhotoPlaceholder } from '@/components/shared/photo-placeholder'
import { getProduct, getProducts } from '@/lib/data'

const categoryLabels = { poultry: 'Poultry', fish: 'Fish', eggs: 'Eggs' } as const

export async function generateStaticParams() {
  const products = await getProducts()
  return products.map((product) => ({
    category: product.data.category,
    slug: product.slug,
  }))
}

export async function generateMetadata({ params }: { params: Promise<{ category: string; slug: string }> }): Promise<Metadata> {
  const { category, slug } = await params
  const product = await getProduct(slug)
  if (!product || product.data.category !== category) return { title: 'Product' }
  return {
    title: product.data.name,
    description: product.data.description,
    alternates: { canonical: `/shop/${category}/${slug}` },
  }
}

export default async function ProductPage({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params
  const product = await getProduct(slug)
  if (!product || product.data.category !== category) notFound()

  const price = product.data.priceNgn === null
    ? 'Call for price'
    : `${new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(product.data.priceNgn)}${product.data.priceIsEstimate ? ' (estimate)' : ''}`

  return (
    <main className="site-shell page-section product-detail-page">
      <div className="breadcrumb"><Link href="/shop">Shop</Link><span aria-hidden="true">/</span><Link href={`/shop/${category}`}>{categoryLabels[product.data.category]}</Link><span aria-hidden="true">/</span><span>{product.data.name}</span></div>
      <div className="product-detail-grid">
        <div className="product-detail-visual">
          {product.data.image ? (
            <Image src={product.data.image} alt={product.data.imageAlt || product.data.name} width={900} height={760} priority sizes="(max-width: 800px) 100vw, 50vw" />
          ) : (
            <PhotoPlaceholder kind={product.data.category} label="Farm photo coming soon" />
          )}
        </div>
        <div className="product-detail-copy">
          <p className="eyebrow">{categoryLabels[product.data.category]}</p>
          <h1>{product.data.name}</h1>
          <p className="product-detail-description">{product.data.description}</p>
          <p className="detail-price">{price}</p>
          <p className="detail-note">
            {product.data.priceNgn !== null && product.data.priceIsEstimate
              ? 'Listed price is an estimate. Final price, availability and format are confirmed by your chosen outlet.'
              : 'Availability, format and final price are confirmed by your chosen outlet.'}
          </p>
          {product.data.formats.length > 0 && (
            <div className="format-list">
              <h2>Formats to ask about</h2>
              {product.data.formats.map((format) => <span key={format}><Check aria-hidden="true" size={15} />{format}</span>)}
            </div>
          )}
          <div className="detail-actions">
            <Link href={`/order?product=${product.slug}`} className="button button-primary detail-cta">
              <MessageCircle aria-hidden="true" size={17} /> Ask an outlet about this
            </Link>
            <Link href={`/shop/${product.data.category}`} className="back-link"><ArrowLeft aria-hidden="true" size={15} /> Back to {categoryLabels[product.data.category]}</Link>
          </div>
        </div>
      </div>
    </main>
  )
}
