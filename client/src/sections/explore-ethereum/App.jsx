import { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  Code2,
  Compass,
  FolderGit2,
  Globe,
  Layers,
  ShieldCheck,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';

const ICON_CARDS = [
  { Icon: Users, bg: '#9553f9' },
  { Icon: Trophy, bg: '#00c94d' },
  { Icon: Compass, bg: '#008dff' },
  { Icon: Code2, bg: '#008dff' },
  { Icon: Award, bg: '#ff4bb2' },
  { Icon: Zap, bg: '#ffbf20' },
  { Icon: FolderGit2, bg: '#ff7212' },
  { Icon: Bell, bg: '#ff4bb2' },
  { Icon: Globe, bg: '#008dff' },
];

const ACTIONS = [
  { Icon: Users, bg: '#018dff', title: 'Form Team', desc: 'Invite teammates with a unique 6-character code.' },
  { Icon: FolderGit2, bg: '#747484', title: 'Submit Project', desc: 'Share your repo, live link, demo video, and screenshots.' },
  { Icon: ShieldCheck, bg: '#34c759', title: 'Register Solo', desc: 'Join any published hackathon with one tap.' },
  { Icon: Award, bg: '#f966ac', title: 'Live Judging', tag: 'Rubric', desc: 'Score assigned builds with weighted criteria.' },
];

function Caption({ name, children }) {
  return (
    <div className="caption">
      <h5>{name}</h5>
      <p>{children}</p>
    </div>
  );
}

export default function ExploreEthereum() {
  const [time, setTime] = useState(0);
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;
    const start = performance.now();
    const id = setInterval(() => setTime((performance.now() - start) / 1000), 80);
    return () => clearInterval(id);
  }, []);

  const cycle = time % 9;
  const security = cycle < 2.8 ? 0 : cycle < 6.8 ? 1 : 2;
  const speed = cycle < 3 ? 0 : cycle < 6 ? 1 : 2;
  const scores = [78.4, 86.2, 94.8][speed];
  const activeEmoji = Math.floor(time / 1.1) % 9;
  const step = cycle < 2.8 ? 0 : cycle < 4 ? 1 : cycle < 5.1 ? 2 : cycle < 7.8 ? 3 : 0;
  const rowIndex = Math.floor(time / 2) % 4;

  return (
    <main>
      <section className="explore">
        <h1>
          Run hackathons <span>in a whole new way.</span>
        </h1>
        <div className="grid">
          <article className="panel easy">
            <div className={'easy-art row-' + rowIndex}>
              <div
                style={{
                  position: 'absolute',
                  top: 32,
                  left: 24,
                  right: -20,
                  background: '#111111',
                  borderRadius: 28,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  boxShadow: '0 24px 48px rgba(0,0,0,0.18)',
                }}
              >
                {ACTIONS.map(({ Icon, bg, title, desc, tag }, idx) => (
                  <div
                    key={title}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                      padding: '14px 14px',
                      borderRadius: 18,
                      background: idx === rowIndex ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.03)',
                      transition: 'background 220ms ease',
                    }}
                  >
                    <span
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: bg,
                        color: '#fff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={17} strokeWidth={2.1} />
                    </span>
                    <div style={{ textAlign: 'left', color: '#fff' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <strong style={{ fontSize: 15, fontWeight: 600 }}>{title}</strong>
                        {tag && (
                          <span
                            style={{
                              fontSize: 10,
                              padding: '2px 7px',
                              borderRadius: 99,
                              border: '1px solid rgba(255,255,255,0.22)',
                              color: 'rgba(255,255,255,0.75)',
                            }}
                          >
                            {tag}
                          </span>
                        )}
                      </div>
                      <p style={{ margin: '3px 0 0', fontSize: 12.5, lineHeight: 1.38, color: 'rgba(255,255,255,0.62)' }}>
                        {desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <Caption name="Easy">
              Whether you&apos;re a first-time builder or seasoned organizer, DevArena makes it effortless.
            </Caption>
          </article>

          <article className="panel secure">
            <div className="secure-art">
              <div className={'backup state-' + security}>
                <div>
                  {security > 0 && (
                    <span className={security === 1 ? 'spinner' : 'check'}>
                      {security === 2 ? '✓' : ''}
                    </span>
                  )}
                  {['Verify Access', 'Protecting', 'RBAC Active'][security]}
                </div>
              </div>
            </div>
            <Caption name="Secure">
              Rotating tokens, strict roles.
              <br />
              Protection at every route.
            </Caption>
          </article>

          <article className="panel fast">
            <div className="fast-art">
              <div className="transaction">
                {['Submitted', 'In Judging', 'Published'].map((label, i) => (
                  <div key={label} className={'transaction-row ' + (step > i ? 'done' : '')}>
                    <span className="node">{step > i ? '✓' : ''}</span>
                    <span>{label}</span>
                    <span className="date">{step > i ? 'Live · 14:42' : ''}</span>
                  </div>
                ))}
              </div>
            </div>
            <Caption name="Fast">
              Real-time Socket.io sync.
              <br />
              Instant updates across every room.
            </Caption>
          </article>

          <article className="panel powerful">
            <div className="power-art">
              <div className="speed-card">
                <div className="ghost">
                  avg <span>ℹ</span>
                </div>
                <div className="speed-text" key={speed}>
                  <strong>{['Round 1', 'Finalist', 'Winner'][speed]}</strong>
                  <span>{scores.toFixed(1)} pts</span>
                </div>
                <div className="speed-icons">
                  {[<Layers key="0" size={14} />, <Award key="1" size={14} />, <Trophy key="2" size={14} />].map((icon, i) => (
                    <span key={i} className={speed === i ? 'chosen' : ''}>
                      {icon}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <Caption name="Powerful">
              Weighted rubrics, analytics, and
              <br />
              conflict-free judging built in.
            </Caption>
          </article>

          <article className="panel fun">
            <div className="fun-art">
              <div
                className="emoji-track"
                style={{
                  transform: `translateX(calc(50% - 36px - ${(activeEmoji + 9) * 92}px))`,
                }}
              >
                {[...ICON_CARDS, ...ICON_CARDS, ...ICON_CARDS].map(({ Icon, bg }, i) => (
                  <div
                    className={'emoji ' + (i === activeEmoji + 9 ? 'active' : '')}
                    key={i}
                    style={{
                      background: bg,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                    }}
                  >
                    <Icon size={28} strokeWidth={2} />
                  </div>
                ))}
              </div>
            </div>
            <Caption name="Fun">
              Shipping should feel joyful.
              <br />
              Delightful interactions at every step.
            </Caption>
          </article>
        </div>
      </section>
    </main>
  );
}
