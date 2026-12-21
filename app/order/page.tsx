import type { Metadata } from 'next'
import { OrderInquiryForm } from '@/components/shared/order-inquiry-form'
import { getOutlets, getProducts } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Make an enquiry',
  description: 'Send a product enquiry to the Wolatari outlet of your choice using WhatsApp.',
}

type OrderPageProps = {
  searchParams: Promise<{ product?: string | string[] }>
}

export default async function OrderPage({ searchParams }: OrderPageProps) {
  const [{ product: requestedProduct }, products, outlets] = await Promise.all([
    searchParams,
    getProducts(),
    getOutlets(),
  ])
  const initialSlug = Array.isArray(requestedProduct) ? requestedProduct[0] : requestedProduct
  const selectedProduct = products.find((product) => product.slug === initialSlug) ?? products[0]

  return (
    <main className="site-shell page-section order-page">
      <div className="page-intro compact-intro">
        <p className="eyebrow">A direct line to the farm</p>
        <h1>Tell us what <em>you need.</em></h1>
        <p>This prepares a message to your chosen outlet. They can confirm price, availability and collection with you.</p>
      </div>
      {products.length > 0 && outlets.length > 0 ? (
        <div className="order-layout">
          <div className="order-aside">
            <p className="order-aside-kicker">Wolatari Multipurpose Farms</p>
            <h2>One message starts the conversation.</h2>
            <p>Your enquiry opens in WhatsApp. You review it and choose whether to send it.</p>
            <p className="order-aside-small">This website does not store orders or personal details. A WhatsApp enquiry is not a confirmed order.</p>
          </div>
          <OrderInquiryForm
            key={selectedProduct?.slug ?? 'default'}
            products={products.map((entry) => ({ slug: entry.slug, name: entry.data.name }))}
            outlets={outlets.map((entry) => ({ slug: entry.slug, name: entry.data.name, phone: entry.data.whatsappE164 }))}
            initialProduct={selectedProduct?.slug ?? ''}
          />
        </div>
      ) : (
        <div className="empty-catalogue"><p>Product and outlet information is being updated.</p></div>
      )}
    </main>
  )
}
