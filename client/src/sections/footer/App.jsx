import { Link } from 'react-router-dom';
import { Code2, Globe, Mail } from 'lucide-react';
import { DevArenaLogo } from '@/components/brand/DevArenaLogo';

const groups = [
  [
    'Platform',
    [
      ['Explore Hackathons', '/hackathons'],
      ['My Teams', '/teams'],
      ['Organizer Hub', '/dashboard/hackathons'],
      ['Judging Queue', '/judge'],
    ],
  ],
  [
    'Resources',
    [
      ['Submissions', '/submissions/new'],
      ['Notifications', '/notifications'],
      ['FAQs', '/#faq'],
      ['Live Details', '/#details'],
    ],
  ],
  [
    'Community',
    [
      ['Create Account', '/register'],
      ['Sign In', '/login'],
      ['Profile Settings', '/profile'],
      ['Admin Console', '/admin'],
    ],
  ],
];

export default function Footer() {
  return (
    <main className="demo-root">
      <div className="section-container">
        <footer>
          <div className="footer-inner">
            <Link to="/" className="family-mark" aria-label="DevArena" style={{ width: 'auto', height: 'auto', display: 'inline-flex', alignItems: 'center', color: '#848281' }}>
              <DevArenaLogo variant="mark" size={28} mono />
            </Link>
            <nav aria-label="Footer">
              <ul>
                {groups.map(([title, links]) => (
                  <li key={title}>
                    <h5>{title}</h5>
                    <ul>
                      {links.map(([label, href]) => (
                        <li key={label}>
                          {href.startsWith('/#') ? (
                            <a href={href}>
                              <span>{label}</span>
                            </a>
                          ) : (
                            <Link to={href}>
                              <span>{label}</span>
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="footer-info">
            <p>© {new Date().getFullYear()} DevArena</p>
            <ul className="socials">
              <li>
                <a
                  href="https://github.com/ROhitg-upta/-DevArena"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub repository"
                >
                  <Code2 size={16} strokeWidth={1.75} />
                </a>
              </li>
              <li>
                <Link to="/hackathons" aria-label="Explore hackathons">
                  <Globe size={16} strokeWidth={1.75} />
                </Link>
              </li>
              <li>
                <Link to="/notifications" aria-label="Notifications and updates">
                  <Mail size={16} strokeWidth={1.75} />
                </Link>
              </li>
            </ul>
          </div>
        </footer>
      </div>
    </main>
  );
}
