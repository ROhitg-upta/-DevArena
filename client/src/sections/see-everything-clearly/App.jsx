import { Award, CheckCircle2, Code2, Shield, Trophy, Users } from 'lucide-react';

const GROUPS = [
  {
    name: 'Active Tracks',
    meta: '3 Tracks · 89 Teams',
    checked: false,
    dots: [
      { Icon: Users, bg: '#018dff' },
      { Icon: Code2, bg: '#ffbf20' },
      { Icon: Trophy, bg: '#ff5310' },
    ],
  },
  {
    name: 'Judging Panels',
    meta: '16 Judges · 100% Assigned',
    checked: true,
    dots: [
      { Icon: Shield, bg: '#34c759' },
      { Icon: Award, bg: '#171717' },
      { Icon: Users, bg: '#9553f9' },
      { Icon: Code2, bg: '#00bbca' },
    ],
  },
];

export default function SeeEverythingClearly() {
  return (
    <main id="section">
      <section className="detail" aria-labelledby="section-title">
        <div
          className="panel"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 28,
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 340,
              background: '#ffffff',
              borderRadius: 20,
              border: '1px solid #eaeaea',
              boxShadow: '0 14px 36px rgba(0,0,0,0.06)',
              padding: '10px 14px',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            {GROUPS.map((group) => (
              <div
                key={group.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '12px 6px',
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: '#f5f4f1',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 4,
                    padding: 6,
                    flexShrink: 0,
                  }}
                >
                  {group.dots.slice(0, 4).map(({ Icon, bg }, i) => (
                    <span
                      key={i}
                      style={{
                        borderRadius: '50%',
                        background: bg,
                        color: '#fff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon size={9} strokeWidth={2.4} />
                    </span>
                  ))}
                </div>
                <div style={{ flex: 1 }}>
                  <strong style={{ display: 'block', fontSize: 15, color: '#171717' }}>
                    {group.name}
                  </strong>
                  <span style={{ fontSize: 12.5, color: '#848281' }}>{group.meta}</span>
                </div>
                {group.checked && <CheckCircle2 size={20} color="#018dff" fill="#018dff" stroke="#fff" />}
              </div>
            ))}
          </div>
        </div>
        <div className="copy">
          <h1 id="section-title">See Everything Clearly</h1>
          <p>
            Eliminate chaos with crystal clear breakdowns of registrations, teams, submissions,
            and judge progress. Whether you host 10 teams or 500, DevArena gives you a calm bird&apos;s-eye view of your entire event.
          </p>
        </div>
      </section>
    </main>
  );
}
