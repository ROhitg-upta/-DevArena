import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Code2,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import icons from './icons.json';

const PHONE_FRAME =
  'https://assets.21st.dev/42nd/studio/8aa83d3d861eea60f1ed6e07b2cc77871e43c8c2d448abb93067811192b6ee95/media/phone.png';

const labels = [
  'Screenshots',
  'Demo Video',
  'GitHub Repo',
  'Live URL',
  'Tech Stack',
  'Case Study',
];

export default function NftExperience() {
  return (
    <main>
      <section className="nft-section" aria-label="Project showcase experience">
        <div className="copy">
          <p className="eyebrow">Showcase</p>
          <div className="intro">
            <h1>The best way to showcase projects.</h1>
            <p>
              Present every hackathon build like a launched product. Full rich media support with
              screenshots, video walkthroughs, source repositories, and live demos.
            </p>
          </div>
          <ul className="formats">
            {labels.map((label, i) => (
              <li key={label}>
                <span className="format-icon" dangerouslySetInnerHTML={{ __html: icons[i] }} />
                <span>{label}</span>
              </li>
            ))}
          </ul>
          <Link to="/hackathons" className="watch" style={{ textDecoration: 'none' }}>
            <span
              className="thumbnail"
              style={{
                background: 'linear-gradient(135deg, #171717 0%, #343433 100%)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffcf7b',
              }}
            >
              <Sparkles size={20} strokeWidth={2} />
            </span>
            <span className="watch-label">
              <span>Explore Live Projects</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                Browse directory <ArrowRight size={12} />
              </span>
            </span>
          </Link>
        </div>

        <div className="panel">
          <div className="phone-wrap">
            <div className="phone">
              <img className="frame" src={PHONE_FRAME} alt="Project showcase preview" loading="lazy" />
              <div
                className="phone-content"
                style={{
                  background: '#ffffff',
                  padding: '38px 16px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    borderRadius: 16,
                    height: 180,
                    background:
                      'repeating-linear-gradient(90deg, #101828 0 14px, #3784f4 14px 24px, #ff5310 24px 30px, #f2f0ed 30px 44px, #34c759 44px 52px, #ffcf7b 52px 66px)',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      right: 10,
                      bottom: 10,
                      background: 'rgba(0,0,0,0.68)',
                      color: '#fff',
                      borderRadius: 99,
                      padding: '4px 8px',
                      fontSize: 10,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <PlayCircle size={11} /> 01:45
                  </span>
                </div>
                <div>
                  <strong style={{ display: 'block', fontSize: 18, color: '#171717', letterSpacing: '-0.02em' }}>
                    PulseWatch Live
                  </strong>
                  <span style={{ fontSize: 12, color: '#747484' }}>
                    Team Orbit · 1st Place Finalist
                  </span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {['React', 'Node.js', 'Socket.io', 'MongoDB'].map((tag) => (
                    <span
                      key={tag}
                      style={{
                        fontSize: 10.5,
                        padding: '3px 8px',
                        borderRadius: 99,
                        background: '#f2f0ed',
                        color: '#343433',
                        fontWeight: 500,
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                  <span
                    style={{
                      flex: 1,
                      padding: '8px 0',
                      borderRadius: 10,
                      background: '#171717',
                      color: '#fff',
                      fontSize: 11,
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 4,
                    }}
                  >
                    <ExternalLink size={12} /> Live Demo
                  </span>
                  <span
                    style={{
                      flex: 1,
                      padding: '8px 0',
                      borderRadius: 10,
                      background: '#f2f0ed',
                      color: '#171717',
                      fontSize: 11,
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 4,
                    }}
                  >
                    <Code2 size={12} /> Source
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#848281', borderTop: '1px solid #eaeaea', paddingTop: 8 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <ImageIcon size={11} /> 5 Screenshots
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <Layers size={11} /> Avg 92.4 pts
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
