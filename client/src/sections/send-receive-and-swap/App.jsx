import { useEffect, useRef, useState } from 'react';
import { Award, Check, Code2, Send, Share2, Users } from 'lucide-react';

const durations = [5133, 3600, 5333];
const PHONE_FRAME =
  'https://assets.21st.dev/42nd/studio/be56b3652ed8b084de2b677890c0f5d9c7a97c516c9a3897b41b9897c214f96f/assets/phone.png';

function InviteQR({ glow }) {
  const dots = [];
  for (let y = 0; y < 31; y++) {
    for (let x = 0; x < 31; x++) {
      if ((x < 7 && y < 7) || (x > 23 && y < 7) || (x < 7 && y > 23) || (x > 11 && x < 19 && y > 11 && y < 19)) continue;
      if ((x * 71 + y * 43 + x * y * 19) % 101 < 52) {
        dots.push(
          <circle
            key={`${x}-${y}`}
            cx={x * 4.6 + 9}
            cy={y * 4.6 + 9}
            r="1.75"
            fill={glow && x + y > 22 ? '#018dff' : '#111'}
          />
        );
      }
    }
  }
  return (
    <svg viewBox="0 0 160 160">
      <rect width="160" height="160" rx="18" fill="white" />
      {dots}
      {[[6, 6], [125, 6], [6, 125]].map(([x, y]) => (
        <g key={`${x},${y}`}>
          <rect x={x} y={y} width="29" height="29" rx="7" fill="#111" />
          <rect x={x + 3} y={y + 3} width="23" height="23" rx="4" fill="#fff" />
          <rect x={x + 7} y={y + 7} width="15" height="15" rx="3" fill="#111" />
        </g>
      ))}
      <rect x="66" y="66" width="28" height="28" rx="8" fill={glow ? '#018dff' : '#111'} />
      <polygon points="80,72 86,80 80,88 74,80" fill="#ff5310" />
    </svg>
  );
}

function Status() {
  return (
    <div className="status">
      <span>9:41</span>
      <span>▴▴▴ ◔ ▰</span>
    </div>
  );
}

function FormTeamScreen({ phase }) {
  const members = [
    { name: 'Aarav', role: 'Leader', bg: '#018dff' },
    { name: 'Meera', role: 'Frontend', bg: '#ff5310' },
    { name: 'Kabir', role: 'Backend', bg: '#34c759' },
  ];
  return (
    <>
      <Status />
      <div className="toolbar">
        <b>Team</b>
        <span>×</span>
      </div>
      <div className="recipient">
        Code <strong>ARNA7K</strong>
      </div>
      <div className="tabs">
        Roster <span>Locked</span>
        <i>3/4</i>
      </div>
      <div className="collection">
        <span>Team Pulse</span>
        <span>{phase > 2 ? 'Ready' : 'Forming'}</span>
      </div>
      <div className="nfts" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '6px 14px' }}>
        {members.map((m, i) => (
          <div
            key={m.name}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              borderRadius: 12,
              background: 'rgba(255,255,255,0.08)',
              color: '#fff',
              fontSize: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 24, height: 24, borderRadius: '50%', background: m.bg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 10 }}>
                {m.name[0]}
              </span>
              <div>
                <div style={{ fontWeight: 600 }}>{m.name}</div>
                <div style={{ fontSize: 10, opacity: 0.65 }}>{m.role}</div>
              </div>
            </div>
            <Check size={13} color={phase > 1 && i < 2 ? '#34c759' : 'rgba(255,255,255,0.4)'} />
          </div>
        ))}
      </div>
    </>
  );
}

function InviteScreen({ phase }) {
  return (
    <>
      <Status />
      <div className="qr">
        <InviteQR glow={phase > 1 && phase < 3} />
      </div>
      <p className="qr-help">
        Share invite code <strong>ARNA7K</strong> to add teammates atomically before the registration deadline closes.
      </p>
      <div className="share">Copy Invite Code</div>
      <div className="homebar" />
    </>
  );
}

function SubmitScreen({ phase }) {
  const completeness = phase < 1 ? 68 : phase < 2 ? 84 : 100;
  return (
    <>
      <Status />
      <div className="toolbar">
        <b>Submit</b>
        <span>×</span>
      </div>
      <div className="swap-top">
        <div className="token">
          <span className="coin eth">
            <Code2 size={14} />
          </span>
          <div>
            PulseWatch
            <small>Final Draft Ready</small>
          </div>
          <em>Check</em>
        </div>
        <strong className="amount">{completeness}%</strong>
        <small className="convert">5/5 checklist items complete</small>
      </div>
      <div className="swap-down">⌄</div>
      <div className="token dai-row">
        <span className="coin dai">
          <Award size={14} />
        </span>
        <div>
          Rubric Match
          <small>Locked at deadline</small>
        </div>
        <span className="value">Ready</span>
      </div>
      <div style={{ margin: '12px 14px 0', background: '#018dff', color: '#fff', borderRadius: 99, textAlign: 'center', padding: '10px 0', fontSize: 12, fontWeight: 600 }}>
        Submit Project
      </div>
    </>
  );
}

function Phone({ index, phase }) {
  return (
    <div className="phone-wrap">
      <div className="phone">
        <img className="frame" src={PHONE_FRAME} alt="" loading="lazy" />
        <div className="screen">
          {index === 0 ? (
            <FormTeamScreen phase={phase} />
          ) : index === 1 ? (
            <InviteScreen phase={phase} />
          ) : (
            <SubmitScreen phase={phase} />
          )}
        </div>
      </div>
    </div>
  );
}

export default function SendReceiveAndSwap() {
  const root = useRef(null);
  const [clock, setClock] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !root.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.2,
    });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    const start = performance.now() - clock;
    const timer = setInterval(() => setClock(performance.now() - start), 80);
    return () => clearInterval(timer);
  }, [visible]);

  const elapsed = clock % 14066;
  const active = elapsed < 5133 ? 0 : elapsed < 8733 ? 1 : 2;
  const phase = (elapsed - (active === 0 ? 0 : active === 1 ? 5133 : 8733)) / 1000;
  const labels = [
    { name: 'Form Team', Icon: Users },
    { name: 'Invite', Icon: Share2 },
    { name: 'Submit', Icon: Send },
  ];

  return (
    <main>
      <section ref={root} id="send-receive-swap">
        <h1>
          <span>Form, invite, submit.</span>All in one place.
        </h1>
        <div className="columns">
          {labels.map(({ name, Icon }, i) => (
            <div className={'column col-' + i + (active === i ? ' active' : '')} key={name}>
              <div className="panel">
                <div className={i === 1 ? 'bottom-crop' : 'top-crop'}>
                  <Phone
                    index={i}
                    phase={active === i ? phase : clock > durations.slice(0, i + 1).reduce((a, b) => a + b, 0) ? 5 : i === 2 ? 2 : 0}
                  />
                </div>
              </div>
              <div className="label">
                <span className="badge" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={12} strokeWidth={2.2} />
                </span>
                {name}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
