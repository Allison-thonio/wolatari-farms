import { ImageResponse } from 'next/og'

export const alt = 'Wolatari Multipurpose Farms — Fresh poultry, fish and eggs from Yenagoa, Bayelsa'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 84px',
          background: '#07261A',
          color: '#FFFFFF',
          fontFamily: 'Georgia, serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 999,
              background: '#E8A317',
            }}
          />
          <span
            style={{
              fontFamily: 'Arial, sans-serif',
              fontSize: 22,
              letterSpacing: 3,
              textTransform: 'uppercase',
              color: '#F6F9F4',
            }}
          >
            Elebele, Yenagoa · Bayelsa State
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 96, lineHeight: 0.98, letterSpacing: -2 }}>
            Wolatari
          </div>
          <div style={{ fontSize: 44, color: '#E8A317' }}>
            Multipurpose Farms
          </div>
          <div
            style={{
              fontFamily: 'Arial, sans-serif',
              fontSize: 28,
              color: 'rgba(255,255,255,0.85)',
              marginTop: 8,
            }}
          >
            Fresh poultry, fish and eggs across Elebele, Azikoro and Otueke.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 28,
            borderTop: '1px solid rgba(255,255,255,0.22)',
            fontFamily: 'Arial, sans-serif',
            fontSize: 22,
            color: 'rgba(255,255,255,0.78)',
          }}
        >
          <span>Poultry · Catfish · Eggs</span>
          <span>Call or WhatsApp an outlet</span>
        </div>
      </div>
    ),
    { ...size },
  )
}
