import { useState } from 'react';
import { Link } from 'react-router-dom';

const questions = [
  'Is DevArena secure for real hackathons?',
  'How do teams register and join with invite codes?',
  'How does weighted judging and ranking work?',
];

const answers = [
  <>
    Yes. Every endpoint enforces Zod request validation, JWT access/refresh token rotation inside
    httpOnly cookies, reuse detection, and server-side RBAC across{' '}
    <Link to="/hackathons">participant, organizer, judge, and admin roles</Link>.
  </>,
  <>
    Register for any published hackathon from its detail page, then create a squad or join with a
    unique 6-character uppercase invite code. DevArena uses atomic database checks so full teams
    never exceed capacity limits.
  </>,
  <>
    Organizers customize rubric criteria whose weights total exactly 100 and lock automatically once
    the first score is submitted. Judges cannot score their own teams, and leaderboards break ties
    by judge count and earliest submission time.
  </>,
];

export default function FrequentlyAskedQuestions() {
  const [open, setOpen] = useState(null);
  const toggle = (i) => setOpen((v) => (v === i ? null : i));

  return (
    <main className="demo-root" id="faq">
      <div className="inner">
        <section className="faq" aria-labelledby="faq-title">
          <h1 id="faq-title">Frequently Asked Questions</h1>
          <div className="right">
            <div className="accordion">
              {questions.map((q, i) => (
                <div className={`item ${open === i ? 'open' : ''}`} key={q}>
                  <button
                    type="button"
                    className="toggle"
                    aria-label={q}
                    aria-expanded={open === i}
                    aria-controls={`answer-${i}`}
                    onClick={() => toggle(i)}
                  >
                    <span className="horizontal" />
                    <span className="vertical" />
                  </button>
                  <div className="content">
                    <h4 onClick={() => toggle(i)}>{q}</h4>
                    <div
                      id={`answer-${i}`}
                      className="answer-collapse"
                      inert={open !== i ? true : undefined}
                    >
                      <div className="answer">
                        <p>{answers[i]}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Link className="more" to="/hackathons">
              <span>
                Explore Live Hackathons{' '}
                <svg width="18" height="15" viewBox="0 0 18 15" fill="none" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M9.94417 0.373474L17.2534 7.49997L9.94417 14.6265L8.7225 13.3735L13.8492 8.37497H0L0 6.62497L13.8492 6.62497L8.7225 1.62647L9.94417 0.373474Z"
                    fill="currentColor"
                  />
                </svg>
              </span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
