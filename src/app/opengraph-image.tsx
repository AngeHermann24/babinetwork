import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = "Babi network – L'agenda networking d'Abidjan";
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(180deg, #F3F6FA 0%, #F7DDB6 70%, #FFFDF8 100%)',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            width: 140,
            height: 140,
            borderRadius: 32,
            background: '#1E3A6E',
            color: '#D4A017',
            fontSize: 110,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          B
        </div>
        <div style={{ display: 'flex', marginTop: 28, fontSize: 64, fontWeight: 700 }}>
          <span style={{ color: '#1E3A6E' }}>Babi</span>
          <span style={{ color: '#B8860B', marginLeft: 18 }}>network</span>
        </div>
        <div style={{ marginTop: 18, fontSize: 44, fontWeight: 700, color: '#1E3A6E' }}>L&apos;agenda networking</div>
        <div style={{ marginTop: 10, fontSize: 30, color: '#6B7280' }}>Abidjan • Prochains événements</div>
      </div>
    ),
    size,
  );
}
