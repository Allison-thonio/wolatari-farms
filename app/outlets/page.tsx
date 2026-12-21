import type { Metadata } from 'next'
import { OutletCard } from '@/components/shared/outlet-card'
import { getOutlets } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Outlets',
  description: 'Find Wolatari Multipurpose Farms in Elebele, Azikoro and Otueke. Call or WhatsApp an outlet to confirm directions and product availability.',
}

export default async function OutletsPage() {
  const outlets = await getOutlets()

  return (
    <main className="site-shell page-section">
      <div className="page-intro">
        <p className="eyebrow">Come and talk to us</p>
        <h1>Find a Wolatari <em>outlet.</em></h1>
        <p>Call or message the outlet before visiting to confirm product availability and collection details.</p>
      </div>
      <div className="outlet-grid outlet-grid-page">
        {outlets.map((outlet) => <OutletCard key={outlet.slug} outlet={outlet} />)}
      </div>
    </main>
  )
}
