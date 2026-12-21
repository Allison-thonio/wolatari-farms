'use client'

import { FormEvent, useState } from 'react'

type Choice = { slug: string; name: string }

export function OrderInquiryForm({
  products,
  outlets,
  initialProduct,
}: {
  products: Choice[]
  outlets: (Choice & { phone: string })[]
  initialProduct: string
}) {
  const [selectedProduct, setSelectedProduct] = useState(initialProduct)
  const [selectedOutlet, setSelectedOutlet] = useState(outlets[0]?.slug ?? '')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '').trim()
    const phone = String(formData.get('phone') ?? '').trim()
    const notes = String(formData.get('notes') ?? '').trim()
    const productName = products.find((product) => product.slug === selectedProduct)?.name ?? 'a farm product'
    const outlet = outlets.find((item) => item.slug === selectedOutlet)

    if (!outlet || !name || !phone) return

    const message = [
      'Hello Wolatari Farms, I would like to make an enquiry.',
      `Product: ${productName}`,
      `Name: ${name}`,
      `Phone: ${phone}`,
      notes ? `Details: ${notes}` : '',
    ].filter(Boolean).join('\n')
    const whatsappNumber = outlet.phone.replace(/\D/g, '')
    window.location.assign(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`)
  }

  return (
    <form className="inquiry-form" onSubmit={handleSubmit}>
      <label className="form-field">
        <span>Choose an outlet</span>
        <select value={selectedOutlet} onChange={(event) => setSelectedOutlet(event.target.value)} required>
          {outlets.map((outlet) => <option key={outlet.slug} value={outlet.slug}>{outlet.name}</option>)}
        </select>
      </label>
      <label className="form-field">
        <span>What are you asking about?</span>
        <select value={selectedProduct} onChange={(event) => setSelectedProduct(event.target.value)} required>
          {products.map((product) => <option key={product.slug} value={product.slug}>{product.name}</option>)}
        </select>
      </label>
      <label className="form-field">
        <span>Your name</span>
        <input name="name" autoComplete="name" required maxLength={80} />
      </label>
      <label className="form-field">
        <span>Phone number</span>
        <input name="phone" type="tel" autoComplete="tel" required maxLength={32} />
      </label>
      <label className="form-field">
        <span>Anything else? <span className="field-optional">Optional</span></span>
        <textarea name="notes" rows={4} maxLength={500} placeholder="For example, the quantity or format you need." />
      </label>
      <p className="form-privacy">Your message opens in WhatsApp and is sent only when you choose to send it. This website does not store your details.</p>
      <button className="button button-primary form-submit" type="submit">Continue to WhatsApp</button>
    </form>
  )
}
