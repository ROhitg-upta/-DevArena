import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';

const ROWS = [
  [
    {
      name: 'Riya Sharma',
      handle: 'Hackathon Organizer',
      color: '#018dff',
      width: 440,
      text: 'Spinning up rubrics, assigning judges, and exporting final scores took minutes instead of a week of spreadsheets.',
    },
    {
      name: 'Arjun Nair',
      handle: 'Lead Judge',
      color: '#171717',
      width: 440,
      text: 'The scoring workspace is razor clean. Sliders stay synced with weighted totals and conflict checks keep judging fair.',
    },
    {
      name: 'Neha Verma',
      handle: 'Finalist · Team Orbit',
      color: '#34c759',
      width: 440,
      text: 'Our team formed with one 6-character invite code, chatted live inside the room, and shipped our draft before deadline.',
    },
    {
      name: 'Karan Patel',
      handle: 'Campus Lead',
      color: '#ff5310',
      width: 420,
      text: 'Live announcements and Socket.io updates cut down repetitive Discord questions by half during our 36-hour sprint.',
    },
  ],
  [
    {
      name: 'Sanya Kapoor',
      handle: 'Full-Stack Builder',
      color: '#9553f9',
      width: 440,
      text: 'The auto-saved submission checklist caught a missing demo link before cutoff. Best hackathon UX we have used.',
    },
    {
      name: 'Devansh Kulkarni',
      handle: 'Platform Admin',
      color: '#ffbf20',
      width: 440,
      text: 'Audit logs, role switches, and analytics in one dashboard gave our faculty organizers total confidence in the results.',
    },
    {
      name: 'Ananya Iyer',
      handle: 'Design Mentor',
      color: '#f966ac',
      width: 420,
      text: 'Projects look like real product launches on the showcase page. Screenshots and live previews feel effortless.',
    },
    {
      name: 'Vikram Singh',
      handle: 'Backend Engineer',
      color: '#00bbca',
      width: 440,
      text: 'Atomic team limits and deadline guards meant zero disputes over late submissions or overstuffed rosters.',
    },
  ],
];

const getInitials = (name) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('');

function Card({ card }) {
  return (
    <article className="card" style={{ width: card.width, minWidth: card.width }}>
      <div className="card-content">
        <header className="card-header">
          <div className="identity">
            <span
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: card.color,
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: 13,
                flexShrink: 0,
              }}
              aria-hidden="true"
            >
              {getInitials(card.name)}
            </span>
            <div>
              <span className="name">{card.name}</span>
              <div className="handle">{card.handle}</div>
            </div>
          </div>
          <span className="social" aria-hidden="true">
            <MessageSquare size={16} strokeWidth={1.75} />
          </span>
        </header>
        <p className="quote">{card.text}</p>
      </div>
    </article>
  );
}

export default function FriendsOfFamily() {
  return (
    <main>
      <section className="friends" aria-labelledby="friends-title">
        <div className="inner">
          <header className="section-header">
            <div className="intro">
              <h1 id="friends-title">Builders love DevArena</h1>
              <p>Built for organizers, judges, and high-signal teams.</p>
            </div>
            <div className="follow-wrap">
              <Link className="follow-link" to="/register">
                <span className="follow">
                  Join DevArena
                  <svg className="arrow" width="18" height="15" viewBox="0 0 18 15" aria-hidden="true">
                    <path
                      d="M9.94417 0.373474L17.2534 7.49997L9.94417 14.6265L8.7225 13.3735L13.8492 8.37497H0L0 6.62497L13.8492 6.62497L8.7225 1.62647L9.94417 0.373474Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
              </Link>
            </div>
          </header>
        </div>
        <div className="testimonials">
          {ROWS.map((cards, i) => (
            <div className={`row row-${i}`} key={i}>
              {[...cards, ...cards].map((card, j) => (
                <Card key={`${i}-${j}`} card={card} />
              ))}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
