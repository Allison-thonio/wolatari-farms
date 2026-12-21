import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="site-shell page-section status-page">
      <p className="eyebrow">Page not found</p>
      <h1>We couldn&apos;t find <em>that page.</em></h1>
      <p className="status-copy">
        The link may be out of date or moved. Browse our farm catalogue or find your nearest Wolatari outlet.
      </p>
      <div className="hero-actions">
        <Link href="/" className="button button-primary">Back to home</Link>
        <Link href="/shop" className="button button-secondary">Browse products</Link>
      </div>
    </main>
  )
}
