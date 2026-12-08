import { ImageResponse } from 'next/og'

export const alt = 'ITU SKITS: African Stories. Universal Laughter.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          padding: 72,
          background: '#FAF5EE',
          color: '#2C1A12',
        }}
      >
        <div style={{ display: 'flex', fontSize: 30, fontWeight: 700, letterSpacing: 6 }}>ITU SKITS</div>
        <div style={{ display: 'flex', fontSize: 88, fontWeight: 800, lineHeight: 1.05 }}>
          African Stories. Universal Laughter.
        </div>
        <div style={{ display: 'flex', width: 240, height: 14, background: '#E86A58' }} />
      </div>
    ),
    size,
  )
}
