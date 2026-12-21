import Link from 'next/link'
import { Phone } from 'lucide-react'
import { formatNgDisplayPhone, getOutlets } from '@/lib/data'

export async function SiteHeader() {
  const outlets = await getOutlets()
  const primaryOutlet = outlets.find((outlet) => outlet.data.kind === 'farm') ?? outlets[0]

  return (
    <>
      <div className="topline">
        <div className="site-shell topline-inner">
          <span>Elebele, Yenagoa · Bayelsa State</span>
          {primaryOutlet && (
            <a href={`tel:${primaryOutlet.data.phoneE164}`} className="topline-phone">
              <Phone aria-hidden="true" size={14} />
              <span>{formatNgDisplayPhone(primaryOutlet.data.phoneE164)}</span>
            </a>
          )}
        </div>
      </div>
      <header className="site-header">
        <div className="site-shell header-inner">
          <Link href="/" className="wordmark" aria-label="Wolatari Multipurpose Farms home">
            <span className="wordmark-name">Wolatari</span>
            <span className="wordmark-detail">Multipurpose Farms</span>
          </Link>
          <nav className="main-nav" aria-label="Main navigation">
            <Link href="/shop">Shop</Link>
            <Link href="/outlets">Our outlets</Link>
            <Link href="/#ordering">How to order</Link>
          </nav>
          <Link href="/order" className="header-cta">
            Make an enquiry
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </header>
    </>
  )
}
