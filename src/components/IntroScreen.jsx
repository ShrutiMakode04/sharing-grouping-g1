import { useState } from 'react';
import { playAudio, stopNarration } from '../utils/audio';

const JOURNEY_PHASES = [
  { icon: '🔍', label: 'Wonder', desc: 'A sharing mystery!' },
  { icon: '📖', label: 'Story', desc: 'See sharing in action' },
  { icon: '🧪', label: 'Simulate', desc: 'Group items equally' },
  { icon: '🎮', label: 'Practice', desc: 'Gamified challenges' },
  { icon: '📓', label: 'Reflect', desc: 'What did you learn?' },
];

export default function IntroScreen({ onStart }) {
  const [started, setStarted] = useState(false);

  const handleStartIntro = () => {
    setStarted(true);
    playAudio('intro');
  };

  const handleBeginJourney = () => {
    stopNarration();
    onStart();
  };

  return (
    <div className="intro-screen">
      {/* Curriculum badge */}
      <div className="intro-badge">
        ✨  · Grade 1 Maths
      </div>

      {/* Title */}
      <h1 className="intro-title">
        <span style={{ color: 'var(--gold)' }}>Basic Sharing</span>{' '}and{' '}
        <span style={{ color: 'var(--coral)' }}>Grouping</span>
      </h1>

      {/* Mascot */}
      <div className="mascot-container">
        <div className="mascot">🤖</div>
        <div className="speech-bubble">
          Let's explore sharing and grouping! 🍪
        </div>
      </div>

      {/* Description */}
      <p className="intro-desc">
        Learn to share things equally, make groups, and discover the secrets of fair division!
      </p>

      {/* Journey map */}
      <div className="intro-journey-map">
        <h3 className="intro-journey-title">Your Learning Journey</h3>
        <div className="intro-journey-steps">
          {JOURNEY_PHASES.map((p, i) => (
            <div key={i} className="intro-journey-step">
              <div className="intro-journey-icon">{p.icon}</div>
              <div className="intro-journey-info">
                <div className="intro-journey-label">{p.label}</div>
                <div className="intro-journey-desc">{p.desc}</div>
              </div>
              {i < JOURNEY_PHASES.length - 1 && <div className="intro-journey-arrow">→</div>}
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      {!started ? (
        <button className="btn btn-primary btn-lg intro-start-btn" onClick={handleStartIntro} id="start-learning-btn">
          🚀 Start Learning
        </button>
      ) : (
        <button className="btn btn-green btn-lg intro-start-btn" onClick={handleBeginJourney} id="begin-journey-btn">
          ✨ Begin Your Journey
        </button>
      )}

      {/* Feature cards */}
      <div className="feature-cards">
        <div className="feature-card">
          <div className="feature-card-icon">🎯</div>
          <div className="feature-card-label">20+ Challenges</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">🍪</div>
          <div className="feature-card-label">Equal Groups</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">✨</div>
          <div className="feature-card-label">Badges & XP</div>
        </div>
      </div>
    </div>
  );
}
