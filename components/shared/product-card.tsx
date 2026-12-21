import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { ProductEntry } from '@/lib/data'
import { PhotoPlaceholder } from '@/components/shared/photo-placeholder'

const categoryNames = {
  poultry: 'Poultry',
  fish: 'Fish',
  eggs: 'Eggs',
}

const currency = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
})

export function ProductCard({ product }: { product: ProductEntry }) {
  const { data, slug } = product
  const href = `/shop/${data.category}/${slug}`

  return (
    <article className="product-card">
      <Link href={href} className="product-card-visual" tabIndex={-1} aria-hidden="true">
        {data.image ? (
          <span className="product-image-wrap">
            <Image src={data.image} alt="" width={640} height={480} sizes="(max-width: 640px) 100vw, (max-width: 900px) 50vw, 33vw" />
          </span>
        ) : (
          <PhotoPlaceholder kind={data.category} label="Farm photo coming soon" />
        )}
        {data.formats.length > 0 && (
          <span className="format-chip">{data.formats.join(' · ')}</span>
        )}
      </Link>
      <div className="product-card-body">
        <div className="product-card-heading">
          <div>
            <p className="product-category">{categoryNames[data.category]}</p>
            <h3><Link href={href}>{data.name}</Link></h3>
          </div>
          <Link href={href} className="round-link" tabIndex={-1} aria-hidden="true">
            <ArrowUpRight aria-hidden="true" size={18} />
          </Link>
        </div>
        <p className="product-description">{data.description}</p>
        <div className="product-card-bottom">
          <span className="product-price">
            {data.priceNgn === null
              ? 'Call for price'
              : `${currency.format(data.priceNgn)}${data.priceIsEstimate ? ' (est.)' : ''}`}
          </span>
          <span className="availability-note">
            {data.priceNgn !== null && data.priceIsEstimate ? 'Estimate · confirm price' : 'Confirm availability'}
          </span>
        </div>
      </div>
    </article>
  )
}
