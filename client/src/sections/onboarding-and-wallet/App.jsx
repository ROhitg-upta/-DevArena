import { useEffect, useState } from 'react';
import { Award, Check, Grid3X3, Layers, Sparkles, Trophy, Users } from 'lucide-react';

const PHONE_FRAME =
  'https://assets.21st.dev/42nd/studio/2777743a4ba180922f777b6cce11f4cd89297a18eee40ea76a0a2c437c3fc0de/assets/phone.png';

const tracks = [
  ['AI / ML', '42 teams', '#994aff'],
  ['DevTools', '28 teams', '#1c1c1a'],
  ['Climate', '19 teams', '#00bbca'],
  ['FinTech', '24 teams', '#00b9ee'],
  ['Open Web', '31 teams', '#ff9e00'],
  ['Security', '16 teams', '#00bc87'],
  ['Mobile', '14 teams', '#1c1c1a'],
  ['Hardware', '9 teams', '#ff3156'],
];

const criteria = [
  { name: 'Technical Depth', desc: 'Architecture & execution', weight: '30%', color: '#050a09' },
  { name: 'Innovation', desc: 'Originality of approach', weight: '25%', color: '#759fd5' },
  { name: 'UI & Experience', desc: 'Polish & usability', weight: '20%', color: '#00ae89' },
  { name: 'Real Impact', desc: 'Practical usefulness', weight: '15%', color: '#0087d9' },
  { name: 'Presentation', desc: 'Demo & clarity', weight: '10%', color: '#ff9e00' },
];

function Phone({ children }) {
  return (
    <div className="phone">
      <img className="frame" src={PHONE_FRAME} alt="" loading="lazy" />
      <div className="screen">
        <div className="status">
          <span>9:41</span>
          <span>▥ ᴖ ▰</span>
        </div>
        <div className="island" />
        {children}
      </div>
    </div>
  );
}

function SetupScreen({ active, elapsed }) {
  const step = active && elapsed > 0.7 && elapsed < 2.5;
  return (
    <>
      <div className="toolbar">
        <span>{step ? '‹' : '×'}</span>
        <span>ⓘ</span>
      </div>
      <div className={'wallet-stack ' + (step ? 'importing' : '')}>
        <i />
        <i />
        <i>
          <b />
          <em />
        </i>
        {step && <div className="import-arrow">↓</div>}
      </div>
      <div className="sheet">
        <h3>Launch an Arena</h3>
        <p>
          {step
            ? 'Configure banner, rules, team limits, and registration deadline.'
            : 'Draft privately until every prize tier and rubric criterion is ready.'}
        </p>
        <div className="import-option">
          <b>{step ? '✓' : '+'}</b>
          <div>
            {step ? 'Publish Event' : 'Create Draft'}
            <small>
              {step ? 'Immediately listed on /hackathons.' : 'Add tracks, prizes, and dates.'}
            </small>
          </div>
          <span>⋮</span>
        </div>
        <div className="import-option">
          <b><Users size={12} /></b>
          <div>{step ? 'Assign Judges' : 'Set Team Size'}</div>
        </div>
      </div>
      {active && <div className="touch onboarding-touch" />}
    </>
  );
}

function MissionScreen({ active, elapsed }) {
  return (
    <>
      <div className="toolbar">
        <span>⚙</span>
        <strong>Tracks</strong>
        <span>ⓘ</span>
      </div>
      <div className="wallet-heading">
        Event Tracks <span>＋</span>
      </div>
      <div className="wallet-grid">
        {tracks.map(([name, count, color], i) => (
          <div
            key={name}
            className={'wallet ' + (i === 0 ? 'selected' : '') + (active && elapsed > 2 && elapsed < 3 && i === 4 ? ' lifted' : '')}
            style={{ background: color }}
          >
            <b>{name[0]}</b>
            <span className="dots">•••</span>
            <div>
              {name}
              <small>{count}</small>
            </div>
          </div>
        ))}
      </div>
      {active && <div className="touch mission-touch" />}
    </>
  );
}

function RubricOrderScreen({ active, elapsed }) {
  const editing = active && elapsed > 1.1 && elapsed < 5;
  const order = editing && elapsed > 3 ? [1, 0, 2, 3, 4] : [0, 1, 2, 3, 4];
  return (
    <>
      <div className={'token-title ' + (editing ? 'faded' : '')}>
        <b><Trophy size={13} /></b>
        <strong>Rubric</strong>
        <span>100%</span>
      </div>
      <div className="token-tabs">
        {editing ? (
          <>
            <span>⇵ Reordering</span>
            <b>Done</b>
          </>
        ) : (
          <>
            <span>
              Criteria <span className="muted">Weighted</span>
            </span>
            <strong>Total 100</strong>
          </>
        )}
      </div>
      <div className="tokens">
        {criteria.map((c, i) => (
          <div
            key={c.name}
            className={'token ' + (editing && i < 2 ? 'highlight' : '')}
            style={{ transform: `translateY(${(order.indexOf(i) - i) * 32}px)` }}
          >
            <b className="coin" style={{ background: c.color }}>
              {i + 1}
            </b>
            <div>
              {c.name}
              <small>{c.desc}</small>
            </div>
            <div className="value">
              {c.weight}
              <small className="positive">active</small>
            </div>
            {editing && (
              <span className={'check ' + (i < 2 ? 'checked' : '')}>
                {i < 2 ? <Check size={10} /> : ''}
              </span>
            )}
          </div>
        ))}
      </div>
      {active && <div className="touch token-touch" />}
    </>
  );
}

function LabelIcon({ index }) {
  if (index === 0) return <span className="label-icon"><Sparkles size={14} /></span>;
  if (index === 1) return <span className="label-icon"><Grid3X3 size={14} /></span>;
  return <span className="label-icon"><Layers size={14} /></span>;
}

export default function OnboardingAndWallet() {
  const [clock, setClock] = useState(0);
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;
    const start = performance.now();
    const id = setInterval(() => setClock((performance.now() - start) / 1000), 50);
    return () => clearInterval(id);
  }, []);

  const t = clock % 13.15;
  const index = t < 3.4 ? 0 : t < 7.216667 ? 1 : 2;
  const elapsed = t - (index === 0 ? 0 : index === 1 ? 3.4 : 7.216667);

  return (
    <main>
      <section id="onboarding">
        <h1>
          <span>Effortless setup.</span>Masterful judging.
        </h1>
        <div className="columns">
          {['Setup', 'Mission Control', 'Drag and Drop'].map((name, i) => (
            <div
              className={'demo ' + (index === i ? 'active' : '')}
              key={name}
              style={{ '--accent': ['#00c842', '#ffb719', '#ff4c06'][i] }}
            >
              <div className="panel">
                <div className="phone-crop">
                  <Phone>
                    {i === 0 ? (
                      <SetupScreen active={index === i} elapsed={elapsed} />
                    ) : i === 1 ? (
                      <MissionScreen active={index === i} elapsed={elapsed} />
                    ) : (
                      <RubricOrderScreen active={index === i} elapsed={elapsed} />
                    )}
                  </Phone>
                </div>
              </div>
              <div className="label">
                <LabelIcon index={i} />
                <span>{name}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
