import Link from 'next/link'
import { ArrowDown, ArrowUpRight, Sprout } from 'lucide-react'
import { CategoryTile } from '@/components/shared/category-tile'
import { OutletCard } from '@/components/shared/outlet-card'
import { PhotoPlaceholder } from '@/components/shared/photo-placeholder'
import { ProductCard } from '@/components/shared/product-card'
import { getOutlets, getProducts } from '@/lib/data'

const categories = [
  { category: 'poultry' as const, description: 'Broilers, old layers, turkey and gizzard' },
  { category: 'fish' as const, description: 'Catfish and fingerlings' },
  { category: 'eggs' as const, description: 'Eggs from our farm' },
]

export default async function HomePage() {
  const [products, outlets] = await Promise.all([getProducts(), getOutlets()])

  return (
    <main>
      <section className="site-shell hero-section">
        <div className="hero-copy">
          <p className="eyebrow"><Sprout aria-hidden="true" size={17} /> From Elebele, Yenagoa</p>
          <h1>Fresh from our farm in <em>Yenagoa.</em></h1>
          <p className="hero-description">Find poultry, fish and eggs from Wolatari Multipurpose Farms. Ask your nearest outlet about today&apos;s availability and prices.</p>
          <div className="hero-actions">
            <Link href="/shop" className="button button-primary">Browse products</Link>
            <Link href="/outlets" className="button button-secondary">Call an outlet</Link>
          </div>
          <a href="#categories" className="hero-scroll">Explore the farm <ArrowDown aria-hidden="true" size={15} /></a>
        </div>
        <div className="hero-visual">
          <PhotoPlaceholder kind="farm" label="Farm photo coming soon" />
          <div className="hero-caption">
            <span>Wolatari Multipurpose Farms</span>
            <span>Elebele, Bayelsa</span>
          </div>
        </div>
      </section>

      <section className="categories-section" id="categories">
        <div className="site-shell">
          <div className="section-heading section-heading-row">
            <div>
              <p className="eyebrow">What we raise</p>
              <h2>Good food, <em>grown here.</em></h2>
            </div>
            <Link href="/shop" className="text-link">View all products <ArrowUpRight aria-hidden="true" size={17} /></Link>
          </div>
          <div className="category-grid">
            {categories.map((item, index) => (
              <CategoryTile
                key={item.category}
                category={item.category}
                description={item.description}
                className={`category-tile-${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {products.length > 0 && (
        <section className="site-shell featured-section">
          <div className="section-heading section-heading-row">
            <div>
              <p className="eyebrow">Straight from the catalogue</p>
              <h2>Ask about <em>what you need.</em></h2>
            </div>
            <Link href="/shop" className="text-link">Browse the catalogue <ArrowUpRight aria-hidden="true" size={17} /></Link>
          </div>
          <div className="product-grid">
            {products.slice(0, 3).map((product) => <ProductCard key={product.slug} product={product} />)}
          </div>
        </section>
      )}

      <section className="ordering-section" id="ordering">
        <div className="site-shell ordering-inner">
          <div className="ordering-intro">
            <p className="eyebrow">A simple way to order</p>
            <h2>Talk to the outlet. <em>We&apos;ll take it from there.</em></h2>
            <p>Prices and availability can change. Send an enquiry to your chosen outlet and confirm the details directly with the team.</p>
            <Link href="/order" className="button button-light">Start an enquiry</Link>
          </div>
          <ol className="ordering-steps">
            <li><span>1</span><div><h3>Choose what you need</h3><p>Browse the products and pick an outlet.</p></div></li>
            <li><span>2</span><div><h3>Send a WhatsApp message</h3><p>Your enquiry is prepared for the outlet you select.</p></div></li>
            <li><span>3</span><div><h3>Confirm the details</h3><p>The outlet can confirm price, availability and collection.</p></div></li>
          </ol>
        </div>
      </section>

      <section className="site-shell outlets-section">
        <div className="section-heading section-heading-row">
          <div>
            <p className="eyebrow">Find us in Bayelsa</p>
            <h2>Three places to <em>reach us.</em></h2>
          </div>
          <Link href="/outlets" className="text-link">All outlet details <ArrowUpRight aria-hidden="true" size={17} /></Link>
        </div>
        <div className="outlet-grid">
          {outlets.map((outlet) => <OutletCard key={outlet.slug} outlet={outlet} />)}
        </div>
      </section>

      <section className="closing-cta">
        <div className="site-shell closing-inner">
          <div>
            <p className="eyebrow">Wolatari Multipurpose Farms</p>
            <h2>Looking for something <em>fresh?</em></h2>
          </div>
          <Link href="/order" className="button button-primary">Ask an outlet <ArrowUpRight aria-hidden="true" size={17} /></Link>
        </div>
      </section>
    </main>
  )
}
