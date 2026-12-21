import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, MapPin, MessageCircle, Phone } from 'lucide-react'
import { getOutlet, getOutlets } from '@/lib/data'
import { getSiteUrl } from '@/lib/site'

export async function generateStaticParams() {
  const outlets = await getOutlets()
  return outlets.map((outlet) => ({ slug: outlet.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const outlet = await getOutlet(slug)
  return {
    title: outlet ? outlet.data.name : 'Outlet',
    description: outlet ? `${outlet.data.name}, ${outlet.data.address}. Call to confirm availability and collection details.` : 'Wolatari Multipurpose Farms outlet details.',
    alternates: outlet ? { canonical: `/outlets/${outlet.slug}` } : undefined,
  }
}

export default async function OutletPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const outlet = await getOutlet(slug)
  if (!outlet) notFound()

  const whatsappDigits = outlet.data.whatsappE164.replace(/\D/g, '')
  const message = encodeURIComponent(`Hello, I would like to ask Wolatari ${outlet.data.name} about product availability.`)
  const mapUrl = `https://maps.google.com/?q=${encodeURIComponent(outlet.data.address)}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: `Wolatari Multipurpose Farms — ${outlet.data.name}`,
    url: `${getSiteUrl().origin}/outlets/${outlet.slug}`,
    telephone: outlet.data.phoneE164,
    address: {
      '@type': 'PostalAddress',
      streetAddress: outlet.data.address,
      addressRegion: 'Bayelsa',
      addressCountry: 'NG',
    },
  }

  return (
    <main className="site-shell page-section outlet-detail-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Link href="/outlets" className="back-link"><ArrowLeft aria-hidden="true" size={15} /> All outlets</Link>
      <div className="outlet-detail-card">
        <div className="outlet-detail-copy">
          <p className="eyebrow">{outlet.data.kind === 'farm' ? 'Wolatari farm' : 'Wolatari sales outlet'}</p>
          <h1>{outlet.data.name}</h1>
          <p className="outlet-detail-address"><MapPin aria-hidden="true" size={18} />{outlet.data.address}</p>
          <p className="detail-note">
            {outlet.data.hoursNote || 'Please call before visiting to confirm today\'s opening hours and collection options.'}
          </p>
          <div className="outlet-detail-actions">
            <a href={`tel:${outlet.data.phoneE164}`} className="button button-primary"><Phone aria-hidden="true" size={17} /> Call {outlet.data.phoneE164}</a>
            <a href={`https://wa.me/${whatsappDigits}?text=${message}`} target="_blank" rel="noopener noreferrer" className="button button-secondary"><MessageCircle aria-hidden="true" size={17} /> WhatsApp</a>
            <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="text-link">Open directions <ArrowUpRight aria-hidden="true" size={16} /></a>
          </div>
        </div>
      </div>
    </main>
  )
}
