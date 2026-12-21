import Link from 'next/link'
import { ArrowUpRight, MapPin, Phone } from 'lucide-react'
import type { OutletEntry } from '@/lib/data'

export function OutletCard({ outlet }: { outlet: OutletEntry }) {
  const phone = outlet.data.phoneE164
  const whatsapp = outlet.data.whatsappE164.replace(/\D/g, '')
  const message = encodeURIComponent(`Hello, I would like to ask Wolatari ${outlet.data.name} a question.`)

  return (
    <article className="outlet-card">
      <div className="outlet-card-top">
        <span className="outlet-pin"><MapPin aria-hidden="true" size={17} /></span>
        <span className="outlet-kind">{outlet.data.kind === 'farm' ? 'Farm' : 'Sales outlet'}</span>
      </div>
      <h3>{outlet.data.name}</h3>
      <p className="outlet-address">{outlet.data.address}</p>
      <div className="outlet-actions">
        <a href={`tel:${phone}`} className="outlet-action">
          <Phone aria-hidden="true" size={15} /> Call
        </a>
        <a href={`https://wa.me/${whatsapp}?text=${message}`} target="_blank" rel="noopener noreferrer" className="outlet-action">
          WhatsApp
          <ArrowUpRight aria-hidden="true" size={15} />
        </a>
        <Link href={`/outlets/${outlet.slug}`} className="outlet-details">Details</Link>
      </div>
    </article>
  )
}
