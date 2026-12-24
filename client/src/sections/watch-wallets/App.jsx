import { Link } from 'react-router-dom';
import { ArrowRight, Check, Eye } from 'lucide-react';

const TEAMS = [
  { name: 'PulseWatch Live', members: '4 members · Submitted', score: '92.40', delta: '+4.2%', color: '#018dff', init: 'P' },
  { name: 'GridSync AI', members: '3 members · In Judging', score: '89.15', delta: '+2.1%', color: '#171717', init: 'G' },
  { name: 'CivicMap', members: '4 members · Scored', score: '86.80', delta: '+1.8%', color: '#ffbf20', init: 'C' },
  { name: 'DeployNote', members: '2 members · Submitted', score: '84.20', delta: '+0.9%', color: '#6366f1', init: 'D' },
  { name: 'MeshGuard', members: '4 members · Scored', score: '81.90', delta: '+1.4%', color: '#34c759', init: 'M' },
  { name: 'TraceFlow', members: '3 members · Finalist', score: '79.60', delta: '+0.5%', color: '#ff5310', init: 'T' },
];

export default function WatchWallets() {
  return (
    <section className="watch-section" aria-labelledby="watch-heading">
      <div className="watch-inner">
        <div className="watch-copy">
          <p className="eyebrow">Simple</p>
          <h2 id="watch-heading">Track the teams you care about.</h2>
          <p className="description">
            Follow every registered squad, submission update, and scoring milestone in read-only
            views tailored to organizers, judges, and spectators — with live notifications as events happen.
          </p>
          <ul className="benefits">
            {['Watch Any Team', 'Rich Notifications', 'Role-Based Views'].map((label) => (
              <li key={label}>
                <Check size={17} strokeWidth={2.5} aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
          <Link to="/hackathons" className="demo-link">
            <span className="demo-thumb" aria-hidden="true">
              <Eye size={16} />
            </span>
            <span className="demo-meta">
              <strong>Live Leaderboards</strong>
              <small>
                Explore active arenas <ArrowRight size={11} />
              </small>
            </span>
          </Link>
        </div>

        <div className="watch-panel">
          <div className="phone-shell">
            <div className="phone-status">
              <span>9:41</span>
              <span className="notch" aria-hidden="true" />
              <span>▴▴▴ ▰</span>
            </div>
            <div className="phone-header">
              <span className="avatar">A</span>
              <strong>Buildfest 2027</strong>
            </div>
            <div className="readonly-banner">
              <Eye size={13} aria-hidden="true" />
              <span>Live judging progress view</span>
            </div>
            <div className="tabs-row">
              <span className="tab active">Teams</span>
              <span className="tab">Leaderboard</span>
              <strong className="total">142 squads</strong>
            </div>
            <ul className="team-list">
              {TEAMS.map((team) => (
                <li key={team.name}>
                  <span className="team-icon" style={{ background: team.color }}>
                    {team.init}
                  </span>
                  <div className="team-info">
                    <strong>{team.name}</strong>
                    <small>{team.members}</small>
                  </div>
                  <div className="team-score">
                    <strong>{team.score}</strong>
                    <small>{team.delta}</small>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
