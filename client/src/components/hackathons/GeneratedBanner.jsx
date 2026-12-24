import { cn } from '@/lib/utils';

const PALETTES = [
  ['#f7e2d9', '#f2ede5', '#c93812'],
  ['#e5edf5', '#f2ede5', '#0a558c'],
  ['#e3f1ea', '#f2ede5', '#0e6b47'],
  ['#f4ebd9', '#f2ede5', '#8a4b08'],
  ['#ece6f3', '#f2ede5', '#6b3fa0'],
  ['#f3e7df', '#faf3ec', '#d14d24'],
];

const hashSeed = (seed = '') => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash;
};

export function GeneratedBanner({ seed = 'devarena', title = '', className }) {
  const hash = hashSeed(seed || title || 'devarena');
  const [fromColor, toColor, accent] = PALETTES[hash % PALETTES.length];
  const pattern = hash % 3;

  return (
    <div
      aria-hidden="true"
      className={cn('relative h-full w-full overflow-hidden', className)}
      style={{
        background: `linear-gradient(135deg, ${fromColor} 0%, ${toColor} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 600 320"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-75"
        fill="none"
      >
        {pattern === 0 && (
          <>
            <circle cx="480" cy="80" r="140" stroke={accent} strokeOpacity="0.18" strokeWidth="1.5" />
            <circle cx="480" cy="80" r="95" stroke={accent} strokeOpacity="0.22" strokeWidth="1.5" />
            <circle cx="480" cy="80" r="50" fill={accent} fillOpacity="0.12" />
            <path d="M0 240 L600 180" stroke={accent} strokeOpacity="0.14" strokeWidth="1.5" />
          </>
        )}
        {pattern === 1 && (
          <>
            {Array.from({ length: 8 }).map((_, i) => (
              <line
                key={i}
                x1={i * 90 - 40}
                y1="0"
                x2={i * 90 + 120}
                y2="320"
                stroke={accent}
                strokeOpacity="0.14"
                strokeWidth="1.5"
              />
            ))}
            <rect x="420" y="190" width="120" height="80" rx="18" fill={accent} fillOpacity="0.14" />
          </>
        )}
        {pattern === 2 && (
          <>
            {Array.from({ length: 5 }).map((_, i) => (
              <rect
                key={i}
                x={320 + i * 44}
                y={220 - (i + 1) * 30}
                width="28"
                height={(i + 1) * 30 + 60}
                rx="10"
                fill={accent}
                fillOpacity={0.08 + i * 0.035}
              />
            ))}
            <circle cx="110" cy="90" r="64" stroke={accent} strokeOpacity="0.18" strokeWidth="1.5" />
          </>
        )}
      </svg>
    </div>
  );
}
