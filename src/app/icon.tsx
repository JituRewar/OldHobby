import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';
export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 16,
          background: '#1E293B',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#D97706',
          borderRadius: '7px',
          fontWeight: 900,
          border: '1.5px solid #D97706',
          letterSpacing: '-0.5px',
        }}
      >
        OH
      </div>
    ),
    {
      ...size,
    }
  );
}
