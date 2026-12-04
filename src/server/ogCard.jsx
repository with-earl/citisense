import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { STATUS_STEPS, getStatusMeta } from '@core/utils/status.js';

// Sharing cards (design-audit §12.9): 1200×630, light theme. Images can't read CSS
// variables, so the colours below copy tokens.css.
export const OG_SIZE = { width: 1200, height: 630 };

const INK_1 = '#0f172a';
const INK_3 = '#475569';
const BRAND = '#1d4ed8';
const LINE = '#cbd5e1';
const STATUS_COLOUR = {
  under_review: ['#475569', '#f1f5f9'],
  verified: ['#0f766e', '#f0fdfa'],
  in_progress: ['#0369a1', '#f0f9ff'],
  on_hold: ['#b45309', '#fffbeb'],
  resolved: ['#15803d', '#f0fdf4'],
  dismissed: ['#57534e', '#f5f5f4'],
};

async function fonts() {
  const dir = join(process.cwd(), 'node_modules/@fontsource/public-sans/files');
  return Promise.all([400, 600, 700].map(async (weight) => ({
    name: 'Public Sans',
    data: await readFile(join(dir, `public-sans-latin-${weight}-normal.woff`)),
    weight,
    style: 'normal',
  })));
}

/** The StatusTrack drawn for the card: badge, four dots, the line in the status colour. */
function Track({ status }) {
  const meta = getStatusMeta(status);
  const [colour, tint] = STATUS_COLOUR[meta.key];
  const branched = meta.key === 'on_hold' || meta.key === 'dismissed';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <div style={{ display: 'flex', padding: '8px 20px', borderRadius: 999, background: tint, color: colour, fontSize: 28, fontWeight: 600 }}>
        {meta.label}
      </div>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {STATUS_STEPS.map((step, i) => {
          const done = i < meta.step || (i === meta.step && !branched);
          return (
            <div key={step} style={{ display: 'flex', alignItems: 'center' }}>
              {i > 0 ? <div style={{ width: 28, height: 3, background: done ? colour : LINE }} /> : null}
              <div style={{ width: 18, height: 18, borderRadius: 999, border: `3px solid ${done || (i === meta.step && branched) ? colour : LINE}`, background: done ? colour : '#ffffff' }} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Frame({ children, footer }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%', padding: 72, background: '#ffffff', fontFamily: 'Public Sans', color: INK_1 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>{children}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `2px solid ${LINE}`, paddingTop: 28 }}>
        <div style={{ display: 'flex', color: BRAND, fontSize: 40, fontWeight: 700 }}>citisense</div>
        <div style={{ display: 'flex', color: INK_3, fontSize: 28 }}>{footer}</div>
      </div>
    </div>
  );
}

export async function postCard({ content, status, place }) {
  return new ImageResponse(
    (
      <Frame footer="Raise it on CitiSense">
        <Track status={status} />
        <div style={{ display: 'flex', fontSize: 56, fontWeight: 600, lineHeight: 1.2 }}>{content}</div>
        {place ? <div style={{ display: 'flex', fontSize: 30, color: INK_3 }}>{place}</div> : null}
      </Frame>
    ),
    { ...OG_SIZE, fonts: await fonts() },
  );
}

export async function siteCard() {
  return new ImageResponse(
    (
      <Frame footer="Urdaneta City">
        <div style={{ display: 'flex', fontSize: 72, fontWeight: 700, lineHeight: 1.1 }}>See what Urdaneta is raising.</div>
        <div style={{ display: 'flex', fontSize: 36, color: INK_3, lineHeight: 1.4 }}>
          Post what you see, raise what matters, and track it to Resolved.
        </div>
      </Frame>
    ),
    { ...OG_SIZE, fonts: await fonts() },
  );
}
