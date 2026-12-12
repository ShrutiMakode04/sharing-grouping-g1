import { useState, useEffect, useCallback } from 'react';
import { playAudio, stopNarration } from '../utils/audio';

const STORY_SLIDES = [
  {
    image: '/images/story1.png',
    title: "A Picnic Adventure",
    text: 'John, Mike, and Sarah went on a fun picnic together. They brought a big basket filled with yummy treats to share.',
    highlight: '"Sharing makes everything more fun!"',
    mascotText: "Let's see what they brought! 🧺",
  },
  {
    image: '/images/story2.png',
    title: "The Big Apple Problem",
    text: 'They found 12 juicy red apples in the basket. But how can three friends share them fairly? Everyone wants an equal amount!',
    highlight: '"Fair sharing means everyone gets the exact same!"',
    mascotText: "How many will each get? 🍎",
  },
  {
    image: '/images/story3.png',
    title: "Sharing Equally",
    text: 'They carefully dealt the apples one by one onto 3 plates. In the end, each plate had exactly 4 apples. 12 shared among 3 is 4!',
    highlight: '"Equal sharing is just like division!"',
    mascotText: "Wow! 4 apples each! 👏",
  },
  {
    image: '/images/story4.png',
    title: "Cookie Piles",
    text: 'Next, they found a huge pile of 15 chocolate chip cookies. They decided to make small groups of 5 cookies each to save for later.',
    highlight: '"Grouping means putting items into equal sets!"',
    mascotText: "Let's group the cookies! 🍪",
  },
  {
    image: '/images/story5.png',
    title: "Perfect Groups",
    text: 'They put 5 cookies into each paper bag. Since there were 15 cookies, they made exactly 3 bags! Now they are ready for their picnic.',
    highlight: '"Sharing and grouping go hand in hand!"',
    mascotText: "You are a Sharing Pro! 🚀",
  },
];

export default function StoryPhase({ onComplete }) {
  const [slide, setSlide] = useState(0);
  const [anim, setAnim] = useState(false);
  const [textVis, setTextVis] = useState(false);
  const [hlVis, setHlVis] = useState(false);
  const s = STORY_SLIDES[slide];
  const isLast = slide === STORY_SLIDES.length - 1;
  const pct = ((slide + 1) / STORY_SLIDES.length) * 100;

  useEffect(() => {
    setTextVis(true);
    setHlVis(true);
    playAudio(`story_${slide + 1}`);
    return () => stopNarration();
  }, [slide]);

  const goNext = useCallback(() => {
    if (anim) return;
    setAnim(true);
    stopNarration();
    setTimeout(() => { isLast ? onComplete() : setSlide(i => i + 1); setAnim(false); }, 400);
  }, [anim, isLast, onComplete]);

  const goPrev = useCallback(() => {
    if (anim || slide === 0) return;
    setAnim(true);
    stopNarration();
    setTimeout(() => { setSlide(i => i - 1); setAnim(false); }, 400);
  }, [anim, slide]);

  return (
    <div className="story-phase">
      <div className="story-progress">
        <div className="story-progress-bar"><div className="story-progress-fill" style={{ width: `${pct}%` }} /></div>
        <span className="story-progress-label">{slide + 1} / {STORY_SLIDES.length}</span>
      </div>
      <div className={`story-card story-card-flex ${anim ? 'flipping' : ''}`}>
        <div className="story-image-section">
          <img
            src={s.image} alt={s.title} className="story-image"
            style={{ border: '4px solid rgba(255,255,255,0.12)' }}
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </div>
        <div className="story-text-section">
          <h2 className="story-title" style={{ fontSize: '2.4rem', fontWeight: 'bold', marginBottom: '16px' }}>{s.title}</h2>
          <p className={`story-text ${textVis ? 'revealed' : ''}`} style={{ fontSize: '1.4rem', fontWeight: 600, lineHeight: '1.7', marginBottom: 0 }}>{s.text}</p>
          <div className={`story-highlight ${hlVis ? 'visible' : ''}`} style={{ margin: '20px 0', padding: '14px 20px' }}>
            <span>✨</span><span className="story-highlight-text" style={{ fontSize: '1.3rem', fontWeight: 'bold' }}>{s.highlight}</span><span>✨</span>
          </div>
          <div className="story-mascot" style={{ marginTop: 8 }}>
            <div className="mascot" style={{ width: 54, height: 54, fontSize: '1.6rem' }}>🤖</div>
            <div className="speech-bubble" style={{ fontSize: '1rem', padding: '10px 14px', maxWidth: 260 }}>{s.mascotText}</div>
          </div>
        </div>
      </div>
      <div className="story-nav">
        <button className="btn btn-outline btn-sm" onClick={goPrev} disabled={slide === 0} style={{ opacity: slide === 0 ? 0.3 : 1 }}>← Back</button>
        <div className="story-dots">
          {STORY_SLIDES.map((_, i) => (<div key={i} className={`story-dot ${i === slide ? 'active' : i < slide ? 'completed' : ''}`} />))}
        </div>
        <button className={`btn ${isLast ? 'btn-green' : 'btn-primary'} btn-sm`} onClick={goNext}>
          {isLast ? "🚀 Let's Explore!" : 'Next →'}
        </button>
      </div>
    </div>
  );
}
