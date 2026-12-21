'use client'

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          padding: '24px',
          background: '#F6F9F4',
          color: '#07261A',
          fontFamily: 'system-ui, -apple-system, Arial, sans-serif',
        }}
      >
        <main style={{ maxWidth: 480, textAlign: 'center' }}>
          <h1 style={{ fontSize: 36, fontWeight: 500, marginBottom: 12 }}>Something went wrong</h1>
          <p style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 24 }}>
            Please try again in a moment.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              padding: '12px 24px',
              border: 0,
              borderRadius: 999,
              background: '#0F3D2A',
              color: '#FFFFFF',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  )
}
