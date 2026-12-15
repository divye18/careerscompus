import { ImageResponse } from 'next/og';

export const alt = 'CareersCompus: find your direction';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** The picture shown when a link to the site is shared. Midnight ground, ivory title, champagne mark: the Nocturne Atlas colours. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#101014', padding: 80, color: '#F4F0E8' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34, letterSpacing: -0.5 }}>
          <div style={{ width: 18, height: 18, borderRadius: 18, background: '#C9A96E' }} />
          CareersCompus
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 92, lineHeight: 1.05, letterSpacing: -2 }}>
          <div style={{ display: 'flex' }}>Your future has more</div>
          <div style={{ display: 'flex', color: '#C9A96E' }}>than one direction.</div>
        </div>
        <div style={{ display: 'flex', fontSize: 28, color: '#C9C5BC' }}>Explore careers, compare courses, discover universities.</div>
      </div>
    ),
    size,
  );
}
