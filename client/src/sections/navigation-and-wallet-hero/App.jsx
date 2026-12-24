import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Compass, FolderGit2, Layers, Play, ShieldCheck, Users } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { DevArenaLogo } from '@/components/brand/DevArenaLogo';
import art from './source-art.json';
import './source-colors.css';
import './platform.css';

const getDashboardHome = (role) => {
  if (role === 'admin') return '/admin';
  if (role === 'organizer') return '/dashboard/hackathons';
  if (role === 'judge') return '/judge';
  return '/teams';
};

function Artwork() {
  const ref = useRef(null);
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !ref.current) return undefined;
    const animations = [...ref.current.querySelectorAll('g[class*=GroupContainer]')].map((g, i) => {
      g.style.transformBox = 'fill-box';
      g.style.transformOrigin = 'center';
      return g.animate(
        [
          { transform: 'translateY(-1.5px) rotate(-.8deg)' },
          { transform: 'translateY(2px) rotate(1deg)' },
          { transform: 'translateY(-1.5px) rotate(-.8deg)' },
        ],
        {
          duration: 3200 + (i % 7) * 230,
          delay: -i * 137,
          iterations: Infinity,
          easing: 'ease-in-out',
        }
      );
    });
    return () => animations.forEach((a) => a.cancel());
  }, []);

  return (
    <div
      className="art"
      ref={ref}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: art.svg }}
    />
  );
}

const OVERVIEW_STEPS = [
  { icon: Compass, label: 'Launch Event', desc: 'Publish rules, prizes, banners, and dates in minutes.' },
  { icon: Users, label: 'Form Teams', desc: '6-character invite codes with atomic capacity limits.' },
  { icon: FolderGit2, label: 'Submit Projects', desc: 'Auto-saved drafts, GitHub validation, and Cloudinary media.' },
  { icon: Award, label: 'Weighted Judging', desc: 'Conflict-free rubrics, live averages, and CSV leaderboard export.' },
];

export default function NavigationAndWalletHero() {
  const { user, isAuthenticated, isInitializing } = useAuth();
  const [modal, setModal] = useState(null);
  const [menu, setMenu] = useState(null);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') {
        setModal(null);
        setMenu(null);
      }
    }
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = modal ? 'hidden' : '';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [modal]);

  return (
    <>
      <div id="section-root">
        <header>
          <Link className="logo" to="/" aria-label="DevArena" style={{ width: 'auto' }}>
            <DevArenaLogo size={26} />
          </Link>

          <nav aria-label="Primary">
            <div className="navitems">
              <div
                className="navitem"
                onMouseEnter={() => setMenu('Platform')}
                onMouseLeave={() => setMenu(null)}
              >
                <Link to="/hackathons" onFocus={() => setMenu('Platform')} aria-expanded={menu === 'Platform'}>
                  Platform
                  <span className="chevron" />
                </Link>
                <div className={'dropdown developers' + (menu === 'Platform' ? ' open' : '')}>
                  <Link to="/hackathons" onClick={() => setMenu(null)}>
                    <span className="menu-icon" style={{ background: '#018dff', color: '#fff', borderRadius: 10 }}>
                      <Compass size={16} strokeWidth={2} />
                    </span>
                    <div>
                      <strong>Explore Hackathons</strong>
                      <p>Browse live, upcoming, and past arenas.</p>
                    </div>
                  </Link>
                  <Link to="/dashboard/hackathons" onClick={() => setMenu(null)}>
                    <span className="menu-icon family-icon" style={{ background: '#171717', color: '#fff', borderRadius: 10 }}>
                      <Layers size={16} strokeWidth={2} />
                    </span>
                    <div>
                      <strong>Organizer Hub</strong>
                      <p>Manage teams, rubrics, judges, and analytics.</p>
                    </div>
                  </Link>
                </div>
              </div>

              <div
                className="navitem"
                onMouseEnter={() => setMenu('Resources')}
                onMouseLeave={() => setMenu(null)}
              >
                <a href="#details" onFocus={() => setMenu('Resources')} aria-expanded={menu === 'Resources'}>
                  Resources
                  <span className="chevron" />
                </a>
                <div className={'dropdown resources' + (menu === 'Resources' ? ' open' : '')}>
                  <Link to="/teams" onClick={() => setMenu(null)}>My Teams</Link>
                  <Link to="/judge" onClick={() => setMenu(null)}>Judging Queue</Link>
                  <a href="#faq" onClick={() => setMenu(null)}>FAQs</a>
                  <Link to="/admin" onClick={() => setMenu(null)}>Admin Console</Link>
                </div>
              </div>

              <a href="#faq">FAQs</a>
            </div>

            <div className="nav-actions">
              {!isInitializing && isAuthenticated && user ? (
                <>
                  <Link className="small light" to="/profile">
                    Profile
                  </Link>
                  <Link className="small dark" to={getDashboardHome(user.role)}>
                    Dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link className="small light" to="/login">
                    Log In
                  </Link>
                  <button
                    type="button"
                    className="small dark"
                    onClick={() => {
                      setMenu(null);
                      setModal('roles');
                    }}
                  >
                    Get Started
                  </button>
                </>
              )}
            </div>
          </nav>
        </header>

        <section id="join">
          <Artwork />
          <div className="hero-copy">
            <h1>
              <span>Your</span> <span>favorite</span>
              <br />
              <span>hackathon</span> <span>platform.</span>
            </h1>
            <p>
              Run high-signal hackathons from kickoff to final leaderboard.
              <br />
              Organizing, building, and judging has never been so simple.
            </p>
            <div className="hero-actions">
              <Link className="pill dark" to="/hackathons">
                <Compass size={17} strokeWidth={2} />
                <span>Explore Hackathons</span>
              </Link>
              <button
                type="button"
                className="pill light"
                onClick={() => setModal('overview')}
              >
                <Play size={15} fill="currentColor" strokeWidth={1.5} />
                <span>How It Works</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {modal && (
        <div className={'overlay ' + modal} onClick={() => setModal(null)}>
          <div
            className="platform-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={modal === 'roles' ? 'Choose Your Role' : 'How DevArena Works'}
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: modal === 'overview' ? 560 : 440 }}
          >
            <div className="modal-title">
              {modal === 'roles' ? 'Get Started on DevArena' : 'How DevArena Works'}
              <button type="button" aria-label="Close overlay" onClick={() => setModal(null)}>
                ×
              </button>
            </div>

            {modal === 'roles' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 12 }}>
                {[
                  {
                    icon: Users,
                    color: '#018dff',
                    title: 'Join as Participant',
                    desc: 'Register, create or join teams, and submit your build.',
                    to: '/register',
                  },
                  {
                    icon: Layers,
                    color: '#171717',
                    title: 'Host as Organizer',
                    desc: 'Publish events, configure weighted rubrics, and track analytics.',
                    to: '/register',
                  },
                  {
                    icon: ShieldCheck,
                    color: '#34c759',
                    title: 'Evaluate as Judge',
                    desc: 'Score assigned projects with live conflict-free guardrails.',
                    to: '/login',
                  },
                ].map(({ icon: Icon, color, title, desc, to }) => (
                  <Link
                    key={title}
                    to={to}
                    onClick={() => setModal(null)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      padding: '14px 16px',
                      borderRadius: 16,
                      border: '1px solid #eaeaea',
                      background: '#fbfaf9',
                      transition: 'background 150ms ease',
                    }}
                  >
                    <span
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: color,
                        color: '#fff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={18} strokeWidth={2} />
                    </span>
                    <div style={{ flex: 1 }}>
                      <strong style={{ display: 'block', fontSize: 15, color: '#171717' }}>
                        {title}
                      </strong>
                      <span style={{ fontSize: 13, color: '#747484' }}>{desc}</span>
                    </div>
                    <ArrowRight size={16} color="#848281" />
                  </Link>
                ))}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, paddingTop: 12 }}>
                {OVERVIEW_STEPS.map(({ icon: Icon, label, desc }, idx) => (
                  <div
                    key={label}
                    style={{
                      padding: 16,
                      borderRadius: 16,
                      border: '1px solid #eaeaea',
                      background: '#fbfaf9',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <span
                        style={{
                          fontFamily: 'monospace',
                          fontSize: 11,
                          fontWeight: 600,
                          color: '#ff5310',
                        }}
                      >
                        0{idx + 1}
                      </span>
                      <Icon size={15} color="#171717" strokeWidth={2} />
                    </div>
                    <strong style={{ display: 'block', fontSize: 14, color: '#171717', marginBottom: 4 }}>
                      {label}
                    </strong>
                    <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.45, color: '#6b6a68' }}>
                      {desc}
                    </p>
                  </div>
                ))}
                <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
                  <Link
                    to="/hackathons"
                    onClick={() => setModal(null)}
                    className="pill dark"
                    style={{ height: 40, padding: '0 18px', fontSize: 14 }}
                  >
                    <span>Browse Live Arenas</span>
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
