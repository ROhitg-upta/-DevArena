import { Link } from 'react-router-dom';
import { ArrowRight, Bell, Check, CheckCircle2, MessageSquare, Trophy, Users } from 'lucide-react';

const PHONE_FRAME =
  'https://assets.21st.dev/42nd/studio/ed9bb5a2724fdc3975a58a0cd4873c663c5dcc5f73e35c49d2aafb6e4f1c1129/assets/phone.png';

const ACTIVITY = [
  { group: 'Pending', items: [{ icon: Trophy, bg: '#018dff', title: 'Judging Queue', meta: '4 assigned builds remaining', tag: '4 due' }] },
  {
    group: 'This Week',
    items: [
      { icon: CheckCircle2, bg: '#ffbf20', title: 'Submitted', meta: 'PulseWatch Live · Buildfest 2027', tag: 'Ready' },
      { icon: Users, bg: '#34c759', title: 'Joined Team', meta: 'Meera accepted invite ARNA7K', tag: '3/4' },
    ],
  },
  {
    group: 'This Month',
    items: [
      { icon: MessageSquare, bg: '#ff5310', title: 'Announcement', meta: 'Demo submission deadline extended 2h', tag: 'Pinned' },
      { icon: Bell, bg: '#171717', title: 'Results Published', meta: 'AI Sprint Leaderboard is now live', tag: '+1st' },
    ],
  },
];

export default function UnderstandWalletActivity() {
  return (
    <main>
      <section id="wallet-activity">
        <div className="copy">
          <p className="eyebrow">Understandable</p>
          <div className="intro">
            <h1>
              Arena activity you <span>can understand.</span>
            </h1>
            <p className="description">
              Every registration, team change, submission update, and judge score is readable at a
              glance — no cryptic IDs or scattered spreadsheets to decode.
            </p>
          </div>
          <ul>
            {['Human-Readable Updates', 'Real-Time Socket Sync', 'Custom Role Filtering'].map((t) => (
              <li key={t}>
                <svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true">
                  <path d="M1 6.76 6.33 12 17 1" fill="none" stroke="currentColor" strokeWidth="2.25" />
                </svg>
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <Link to="/notifications" className="watch" style={{ textDecoration: 'none' }}>
            <span
              className="thumbnail"
              style={{
                background: '#fff3ee',
                border: '1px solid #ffd5c2',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ff5310',
              }}
            >
              <Bell size={18} strokeWidth={2} />
            </span>
            <span className="watch-label">
              <strong>Live Notifications</strong>
              <small style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                Open inbox <ArrowRight size={11} />
              </small>
            </span>
          </Link>
        </div>

        <div className="visual">
          <div className="panel">
            <div className="phone-padding">
              <div className="phone-wrap">
                <div className="phone">
                  <img className="frame" src={PHONE_FRAME} alt="Activity feed preview" loading="lazy" />
                  <div
                    className="screen"
                    style={{
                      background: '#ffffff',
                      padding: '44px 16px 20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                      overflow: 'hidden',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ width: 26, height: 26, borderRadius: '50%', background: '#06b6d4', color: '#fff', fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                          R
                        </span>
                        <strong style={{ fontSize: 14, color: '#171717' }}>Rohit Gupta</strong>
                      </div>
                      <Check size={14} color="#ff5310" strokeWidth={2.5} />
                    </div>

                    {ACTIVITY.map((section) => (
                      <div key={section.group} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <span style={{ fontSize: 11, fontWeight: 600, color: '#848281' }}>
                          {section.group}
                        </span>
                        {section.items.map(({ icon: Icon, bg, title, meta, tag }) => (
                          <div
                            key={title}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10,
                              padding: '8px 10px',
                              borderRadius: 12,
                              background: section.group === 'Pending' ? '#f8f7f5' : '#ffffff',
                              border: '1px solid #f0eeeb',
                            }}
                          >
                            <span
                              style={{
                                width: 28,
                                height: 28,
                                borderRadius: '50%',
                                background: bg,
                                color: '#fff',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              <Icon size={13} strokeWidth={2.2} />
                            </span>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <strong style={{ display: 'block', fontSize: 12, color: '#171717' }}>
                                {title}
                              </strong>
                              <span style={{ display: 'block', fontSize: 10.5, color: '#848281', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {meta}
                              </span>
                            </div>
                            <span style={{ fontSize: 10.5, fontWeight: 600, color: section.group === 'This Month' && tag === '+1st' ? '#34c759' : '#747484' }}>
                              {tag}
                            </span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
