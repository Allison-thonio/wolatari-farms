'use client'

import Link from 'next/link'

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="site-shell page-section status-page">
      <p className="eyebrow">Something went wrong</p>
      <h1>We hit a <em>snag.</em></h1>
      <p className="status-copy">
        Please try loading this page again. If the problem continues, contact one of our outlets directly.
      </p>
      <div className="hero-actions">
        <button type="button" className="button button-primary" onClick={() => reset()}>
          Try again
        </button>
        <Link href="/outlets" className="button button-secondary">Find an outlet</Link>
      </div>
    </main>
  )
}
