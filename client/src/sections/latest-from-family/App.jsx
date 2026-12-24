import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, ShieldCheck } from 'lucide-react';
import { listHackathonsApi } from '@/api/hackathon.api';

const FALLBACK_POSTS = [
  {
    key: 'weighted-rubrics',
    date: 'Platform Highlight',
    title: 'Weighted Rubrics — Fair Scoring Without Spreadsheet Chaos',
    description:
      'Organizers configure innovation, technical depth, UX, impact, and presentation weights that sum strictly to 100. Once the first score lands, rubrics lock automatically to preserve fairness.',
    to: '/hackathons',
    visual: 'code',
  },
  {
    key: 'real-time-arena',
    date: 'Live Collaboration',
    title: 'Built-In Team Chat, Announcements & Instant Notifications',
    description:
      'Authenticated Socket.io rooms keep squads synced with typing indicators, online presence, pinned organizer announcements, and offline-persistent notifications.',
    to: '/register',
    visual: 'arena',
  },
];

function EditorialArt({ kind }) {
  if (kind === 'code') {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          minHeight: 220,
          background: '#fbfaf9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          padding: 24,
        }}
      >
        <div
          style={{
            background: '#fff',
            borderRadius: 20,
            padding: '18px 22px',
            boxShadow: '0 12px 32px rgba(0,0,0,0.06)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          {['25', '30', '20', '—', '15', '10'].map((val, idx) =>
            val === '—' ? (
              <span key={idx} style={{ color: '#c4c2be', fontWeight: 600 }}>—</span>
            ) : (
              <span
                key={idx}
                style={{
                  width: 40,
                  height: 46,
                  borderRadius: 12,
                  border: idx === 4 ? '2px solid #018dff' : '1px solid #eaeaea',
                  background: idx === 5 ? '#f5f4f1' : '#fff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'monospace',
                  fontSize: 15,
                  fontWeight: 700,
                  color: idx === 5 ? '#b3b1ad' : '#171717',
                }}
              >
                {val}
              </span>
            )
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        minHeight: 220,
        background: '#fbfaf9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        style={{
          width: '90%',
          maxWidth: 420,
          background: '#fff',
          borderRadius: 20,
          border: '1px solid #eaeaea',
          padding: 18,
          boxShadow: '0 12px 32px rgba(0,0,0,0.06)',
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          gap: 14,
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { icon: ShieldCheck, color: '#34c759', label: 'RBAC Verified' },
            { icon: Award, color: '#ff5310', label: 'Scores Aggregating' },
          ].map(({ icon: Icon, color, label }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 32, height: 32, borderRadius: '50%', background: color, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={16} />
              </span>
              <span style={{ fontSize: 13.5, fontWeight: 600, color: '#171717' }}>{label}</span>
            </div>
          ))}
        </div>
        <div style={{ fontFamily: 'monospace', fontSize: 22, fontWeight: 700, color: '#018dff', fontVariantNumeric: 'tabular-nums' }}>
          LIVE
        </div>
      </div>
    </div>
  );
}

export default function LatestFromFamily() {
  const [liveEvents, setLiveEvents] = useState([]);

  useEffect(() => {
    let active = true;
    listHackathonsApi({ status: 'published', limit: 2, sort: 'newest' })
      .then((res) => {
        if (!active) return;
        const list = res?.data?.hackathons || res?.data?.items || [];
        if (Array.isArray(list) && list.length === 2) {
          setLiveEvents(list);
        }
      })
      .catch(() => {
        // Fallback smoothly to highlight cards
      });
    return () => {
      active = false;
    };
  }, []);

  const cards =
    liveEvents.length === 2
      ? liveEvents.map((ev, idx) => ({
          key: ev.slug || ev.id || idx,
          date: ev.startDate
            ? `Starts ${new Date(ev.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
            : 'Featured Event',
          title: ev.title,
          description: ev.description || `${ev.theme || 'Buildfest'} · ${ev.mode || 'hybrid'} hackathon on DevArena.`,
          to: `/hackathons/${ev.slug}`,
          bannerUrl: ev.banner?.url || null,
          visual: idx === 0 ? 'code' : 'arena',
        }))
      : FALLBACK_POSTS;

  return (
    <main className="section-frame">
      <div className="container">
        <section className="latest" aria-labelledby="latest-title">
          <h1 id="latest-title">The latest from DevArena</h1>
          <ul className="posts">
            {cards.map((post) => (
              <li key={post.key}>
                <article className="post">
                  <Link to={post.to}>
                    <div className="post-content">
                      <div className="post-media">
                        <div className="image-container">
                          {post.bannerUrl ? (
                            <img src={post.bannerUrl} alt={post.title} loading="lazy" />
                          ) : (
                            <EditorialArt kind={post.visual} />
                          )}
                        </div>
                        <p className="date">{post.date}</p>
                      </div>
                      <div className="post-copy">
                        <h2>{post.title}</h2>
                        <p className="description">{post.description}</p>
                      </div>
                    </div>
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
