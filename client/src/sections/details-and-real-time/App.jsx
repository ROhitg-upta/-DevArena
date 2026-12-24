import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Users } from 'lucide-react';

const EVENTS = [
  { icon: CheckCircle2, bg: '#171717', top: 'Submission received', title: 'PulseWatch Live', right: 'Finalist' },
  { icon: Award, bg: '#018dff', top: 'Judge score submitted', title: 'GridSync AI', right: '92.4 pts' },
  { icon: Users, bg: '#34c759', top: 'Team member joined', title: 'Code ARNA7K', right: '4 / 4' },
];

function Monitor() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;
    const timer = setInterval(() => setActive((prev) => (prev + 1) % EVENTS.length), 2400);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className="monitor"
      aria-label="Animated live hackathon events"
      style={{ position: 'relative', height: 120, width: '100%', maxWidth: 390, margin: '0 auto' }}
    >
      {EVENTS.map(({ icon: Icon, bg, top, title, right }, i) => {
        const rank = (i - active + EVENTS.length) % EVENTS.length;
        const y = rank * 12;
        const scale = [1, 0.94, 0.88][rank];
        const opacity = [1, 0.72, 0.45][rank];
        return (
          <div
            key={title}
            style={{
              position: 'absolute',
              inset: '16px 0 auto 0',
              transform: `translateY(${y}px) scale(${scale})`,
              opacity,
              zIndex: 3 - rank,
              transition: 'transform 450ms cubic-bezier(0.22,1,0.36,1), opacity 350ms ease',
              background: '#ffffff',
              borderRadius: 18,
              border: '1px solid #eaeaea',
              padding: '14px 16px',
              boxShadow: '0 14px 36px rgba(0,0,0,0.08)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <span
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background: bg,
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icon size={18} strokeWidth={2} />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: 'block', fontSize: 11.5, fontWeight: 500, color: '#018dff' }}>
                {top}
              </span>
              <strong style={{ display: 'block', fontSize: 15, color: '#171717' }}>
                {title}
              </strong>
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#747484', fontVariantNumeric: 'tabular-nums' }}>
              {right}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function DetailsAndRealTime() {
  return (
    <main>
      <section className="details" id="details">
        <div className="intro">
          <h1>Details that matter.</h1>
          <p>We sweat the details, no matter how small.</p>
        </div>
        <div className="feature">
          <div className="panel">
            <Monitor />
          </div>
          <div className="description">
            <h2>Monitor In Real-Time</h2>
            <p>
              Track submissions, judge scores, and team activity in real time with live Socket.io
              updates, instant notifications, and seamless state transitions — so you&apos;re always
              first to know what ships.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
