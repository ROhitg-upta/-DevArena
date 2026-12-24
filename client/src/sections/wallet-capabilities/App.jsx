const capabilities = [
  [
    'Teams & Invite Codes',
    'Form teams solo or in squads with unique 6-character uppercase invite codes, atomic capacity guards, leader transfer, and lock controls.',
  ],
  [
    'Weighted Rubrics',
    'Customize innovation, technical, UX, impact, and presentation criteria whose weights always sum to 100 and lock once judging begins.',
  ],
  [
    'Rich Project Submissions',
    'Multi-step draft auto-save with repository link checks, completeness meter, thumbnails, and drag-to-reorder screenshot galleries.',
  ],
  [
    'Real-Time Socket Rooms',
    'Authenticated team chat with typing indicators, online presence, rate limiting, pinned announcements, and instant notifications.',
  ],
  [
    'Strict Role Security',
    'JWT access/refresh token rotation in httpOnly cookies, Zod validation on every route, and conflict-of-interest checks for judges.',
  ],
  [
    'Admin & Analytics',
    'Full user and hackathon moderation, 180-day audit logs, registration trends, judge progress rings, and one-click CSV exports.',
  ],
];

export default function WalletCapabilities() {
  return (
    <main>
      <section className="wallet-capabilities" aria-label="Platform capabilities">
        <div className="section-container">
          <div className="capabilities-grid">
            {capabilities.map(([title, description]) => (
              <div className="capability" key={title}>
                <h5>{title}</h5>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
