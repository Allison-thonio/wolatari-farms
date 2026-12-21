import Link from 'next/link'
import { getOutlets } from '@/lib/data'

export async function SiteFooter() {
  const outlets = await getOutlets()
  const primaryOutlet = outlets.find((outlet) => outlet.data.kind === 'farm') ?? outlets[0]

  return (
    <footer className="site-footer">
      <div className="site-shell footer-main">
        <div className="footer-brand">
          <Link href="/" className="footer-wordmark">
            Wolatari
          </Link>
          <p>Multipurpose Farms · Bayelsa, Nigeria</p>
        </div>
        <div className="footer-links">
          <div>
            <h2>Explore</h2>
            <Link href="/shop">Shop products</Link>
            <Link href="/outlets">Find an outlet</Link>
            <Link href="/#ordering">How to order</Link>
          </div>
          <div>
            <h2>Get in touch</h2>
            {primaryOutlet && <a href={`tel:${primaryOutlet.data.phoneE164}`}>Call the farm</a>}
            <Link href="/order">Send an enquiry</Link>
            <Link href="/privacy">Privacy</Link>
          </div>
        </div>
      </div>
      <div className="site-shell footer-bottom">
        <span>Wolatari Multipurpose Farms</span>
        <span>Elebele, Yenagoa · Bayelsa State</span>
      </div>
    </footer>
  )
}
