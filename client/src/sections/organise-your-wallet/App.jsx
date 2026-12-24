import { Award, Layers, Star } from 'lucide-react';

export default function OrganiseYourWallet() {
  return (
    <main className="section-layout">
      <section id="wallet-section" aria-labelledby="wallet-heading">
        <div
          className="panel"
          aria-label="Animated demonstration of organizing rubric criteria"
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
              padding: 10,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            {[
              { icon: Layers, bg: '#171717', title: 'Technical Depth', sub: 'Max 10 pts · Weight 30%', val: '30%', starred: true },
              { icon: Award, bg: '#018dff', title: 'Innovation', sub: 'Max 10 pts · Weight 25%', val: '25%', starred: false },
            ].map(({ icon: Icon, bg, title, sub, val, starred }) => (
              <div
                key={title}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 14,
                  background: starred ? '#fbfaf9' : '#fff',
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
                  <Icon size={17} strokeWidth={2} />
                </span>
                <div style={{ flex: 1 }}>
                  <strong style={{ display: 'block', fontSize: 14.5, color: '#171717' }}>
                    {title}
                  </strong>
                  <span style={{ fontSize: 12, color: '#848281' }}>{sub}</span>
                </div>
                <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <strong style={{ fontSize: 14, color: '#171717', fontVariantNumeric: 'tabular-nums' }}>
                    {val}
                  </strong>
                  <Star
                    size={14}
                    fill={starred ? '#ffbf20' : 'none'}
                    color={starred ? '#ffbf20' : '#c9c7c3'}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="copy">
          <h1 id="wallet-heading">Organize Your Rubric</h1>
          <p>
            Take full control over evaluation with structured weighted criteria. Drag to reorder
            scoring dimensions, lock rubrics once judging starts, and export clean CSV rankings in one click.
          </p>
        </div>
      </section>
    </main>
  );
}
