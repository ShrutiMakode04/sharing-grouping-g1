import React, { useState, useCallback, useEffect } from 'react';
import { sounds, playAudio, stopNarration } from '../utils/audio';

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

const STATIONS = [
  { id: 0, title: 'Share Equally', subtitle: 'Distribute Items', icon: '🤲' },
  { id: 1, title: 'Make Groups', subtitle: 'Pack Boxes', icon: '📦' },
  { id: 2, title: 'Garden Arrays', subtitle: 'Rows & Columns', icon: '🌱' },
  { id: 3, title: 'Balance Scale', subtitle: 'Make Equal', icon: '⚖️' },
];

// ═══════════════════════════════════════════════════
// STATION 1: Share Equally (Distributing into boxes)
// ═══════════════════════════════════════════════════
function Station1({ onNext }) {
  const [round, setRound] = useState(0);
  const [total, setTotal] = useState(0);
  const [numBoxes, setNumBoxes] = useState(0);
  const [items, setItems] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const b = randInt(2, 4);
    const perBox = randInt(2, 5);
    const t = b * perBox;
    setTotal(t);
    setNumBoxes(b);
    setBoxes(Array(b).fill(0));
    setItems(Array(t).fill({ id: 0, grouped: false }).map((_, i) => ({ id: i, grouped: false })));
    setDone(false);
  }, [round]);

  const handleShare = (boxIdx) => {
    if (done) return;
    const remainingIdx = items.findIndex(item => !item.grouped);
    if (remainingIdx === -1) return;
    
    const target = total / numBoxes;
    if (boxes[boxIdx] >= target) {
       sounds.wrong();
       return;
    }

    sounds.click();
    const newItems = [...items];
    newItems[remainingIdx] = { ...newItems[remainingIdx], grouped: true };
    setItems(newItems);
    
    const newBoxes = [...boxes];
    newBoxes[boxIdx] += 1;
    setBoxes(newBoxes);

    if (newBoxes.every(b => b === target)) {
      setTimeout(() => { setDone(true); sounds.correct(); }, 200);
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div className="station-header"><h2>🤲 Share Equally</h2></div>
      <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: 16 }}>
        Share {total} cookies equally among {numBoxes} plates! Click a plate to give it a cookie.
      </p>
      
      <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
         <div style={{ background: 'rgba(255,255,255,0.05)', padding: 20, borderRadius: 16, minWidth: 200 }}>
             <h3 style={{ color: 'var(--gold)' }}>Cookie Jar</h3>
             <div style={{ fontSize: '2rem', display: 'flex', flexWrap: 'wrap', gap: 5, justifyContent: 'center' }}>
                 {items.filter(i => !i.grouped).map(i => <span key={i.id}>🍪</span>)}
                 {items.filter(i => !i.grouped).length === 0 && <span style={{fontSize: '1rem', color: 'var(--text-muted)'}}>Empty!</span>}
             </div>
         </div>
      </div>

      <div style={{ display: 'flex', gap: 15, justifyContent: 'center', flexWrap: 'wrap' }}>
         {boxes.map((count, i) => (
             <div key={i} onClick={() => handleShare(i)} style={{ 
                 width: 120, minHeight: 120, border: '3px dashed var(--coral)', borderRadius: '50%',
                 display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                 cursor: 'pointer', background: 'rgba(255,100,100,0.1)', fontSize: '1.5rem', padding: 10
             }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 4 }}>
                   {Array(count).fill(0).map((_, j) => <span key={j}>🍪</span>)}
                </div>
             </div>
         ))}
      </div>

      {done && (
        <div style={{ marginTop: 20, animation: 'bounceIn 0.5s' }}>
          <p style={{ color: 'var(--green)', fontWeight: 700, fontSize: '1.1rem', marginBottom: 12 }}>🎉 Great! Everyone got {total/numBoxes} cookies!</p>
          <button className={`btn ${round < 2 ? 'btn-outline' : 'btn-primary'}`} onClick={() => round < 2 ? setRound(r => r + 1) : onNext()}>
            {round < 2 ? `Round ${round + 2} →` : 'Next Station →'}
          </button>
        </div>
      )}
      <div style={{ marginTop: 12, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Round {round + 1} / 3</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════
// STATION 2: Make Groups
// ═══════════════════════════════════════════════════
function Station2({ onNext }) {
  const [round, setRound] = useState(0);
  const [total, setTotal] = useState(0);
  const [groupSize, setGroupSize] = useState(0);
  const [items, setItems] = useState([]);
  const [groups, setGroups] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const size = randInt(2, 5);
    const numG = randInt(2, 4);
    const t = size * numG;
    setTotal(t);
    setGroupSize(size);
    setGroups(0);
    setItems(Array(t).fill(false)); // false = not grouped
    setDone(false);
  }, [round]);

  const makeGroup = () => {
    if (done) return;
    const remaining = items.filter(x => !x).length;
    if (remaining < groupSize) return;

    sounds.click();
    let count = 0;
    const newItems = items.map(x => {
        if (!x && count < groupSize) {
            count++;
            return true;
        }
        return x;
    });
    setItems(newItems);
    setGroups(g => g + 1);

    if (newItems.every(x => x)) {
        setTimeout(() => { setDone(true); sounds.correct(); }, 200);
    }
  };

  return (
    <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div className="station-header"><h2>📦 Make Groups</h2></div>
      <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: 4 }}>
        We have {total} apples. Put them into bags of {groupSize} apples each!
      </p>
      
      <div style={{
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)',
        padding: '20px', borderRadius: 20, marginTop: 16, maxWidth: 450, width: '100%',
      }}>
          <div style={{ fontSize: '2rem', display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 20 }}>
             {items.map((grouped, i) => (
                 <span key={i} style={{ opacity: grouped ? 0.2 : 1, transition: 'opacity 0.3s' }}>🍎</span>
             ))}
          </div>
          
          <button className="btn btn-primary" onClick={makeGroup} disabled={done} style={{ fontSize: '1.1rem', padding: '12px 24px' }}>
              🛍️ Pack a Bag of {groupSize}
          </button>
      </div>

      {groups > 0 && (
         <div style={{ display: 'flex', gap: 15, justifyContent: 'center', marginTop: 20 }}>
             {Array(groups).fill(0).map((_, i) => (
                 <div key={i} style={{ padding: 10, border: '2px solid var(--gold)', borderRadius: 12, background: 'rgba(255,215,0,0.1)', fontSize: '1.2rem' }}>
                    🛍️ Bag {i+1}
                 </div>
             ))}
         </div>
      )}

      {done && (
        <div style={{ marginTop: 24, animation: 'bounceIn 0.5s' }}>
          <p style={{ color: 'var(--green)', fontWeight: 700, fontSize: '1.2rem', marginBottom: 12 }}>
            🎉 Perfect! You made {total/groupSize} bags!
          </p>
          <button className={`btn ${round < 2 ? 'btn-outline' : 'btn-primary'}`} onClick={() => round < 2 ? setRound(r => r + 1) : onNext()}>
            {round < 2 ? `Round ${round + 2} →` : 'Next Station →'}
          </button>
        </div>
      )}
      <div style={{ marginTop: 20, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Round {round + 1} / 3</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════
// STATION 3: Garden Arrays (Rows & Columns)
// ═══════════════════════════════════════════════════
function Station3({ onNext }) {
  const [round, setRound] = useState(0);
  const [rows, setRows] = useState(0);
  const [cols, setCols] = useState(0);
  const [placed, setPlaced] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const r = randInt(2, 4);
    const c = randInt(2, 5);
    setRows(r);
    setCols(c);
    setPlaced(0);
    setDone(false);
  }, [round]);

  const handlePlace = () => {
    if (done) return;
    sounds.click();
    const nextPlaced = placed + 1;
    setPlaced(nextPlaced);
    if (nextPlaced >= rows * cols) {
      setTimeout(() => { setDone(true); sounds.correct(); }, 200);
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div className="station-header"><h2>🌱 Garden Arrays</h2></div>
      <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: 16 }}>
        Plant a garden with {rows} rows and {cols} columns! We need {rows * cols} seeds total.
      </p>

      <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
         <div style={{ background: 'rgba(255,255,255,0.05)', padding: 20, borderRadius: 16, minWidth: 200 }}>
             <h3 style={{ color: 'var(--gold)' }}>Seed Bag</h3>
             <div style={{ fontSize: '2rem', display: 'flex', flexWrap: 'wrap', gap: 5, justifyContent: 'center' }}>
                 {Array((rows * cols) - placed).fill(0).map((_, i) => <span key={i} style={{cursor: 'pointer'}} onClick={handlePlace}>🌰</span>)}
                 {((rows * cols) - placed) === 0 && <span style={{fontSize: '1rem', color: 'var(--text-muted)'}}>Empty!</span>}
             </div>
         </div>
      </div>

      <div style={{ display: 'inline-grid', gridTemplateColumns: `repeat(${cols}, 50px)`, gridTemplateRows: `repeat(${rows}, 50px)`, gap: 5, background: 'rgba(139,69,19,0.3)', padding: 15, borderRadius: 12, border: '4px solid rgba(139,69,19,0.5)' }}>
         {Array(rows * cols).fill(0).map((_, i) => (
             <div key={i} style={{ border: '2px dashed rgba(255,255,255,0.2)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', background: i < placed ? 'rgba(76, 175, 80, 0.2)' : 'rgba(139,69,19,0.2)', transition: 'all 0.3s' }}>
                {i < placed ? '🌱' : ''}
             </div>
         ))}
      </div>

      {done && (
        <div style={{ marginTop: 24, animation: 'bounceIn 0.5s' }}>
          <p style={{ color: 'var(--green)', fontWeight: 700, fontSize: '1.2rem', marginBottom: 12 }}>
            🎉 Beautiful! {rows} x {cols} = {rows * cols} plants!
          </p>
          <button className={`btn ${round < 2 ? 'btn-outline' : 'btn-primary'}`} onClick={() => round < 2 ? setRound(r => r + 1) : onNext()}>
            {round < 2 ? `Round ${round + 2} →` : 'Next Station →'}
          </button>
        </div>
      )}
      <div style={{ marginTop: 20, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Round {round + 1} / 3</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════
// STATION 4: Balance the Scale
// ═══════════════════════════════════════════════════
function Station4({ onComplete }) {
  const [round, setRound] = useState(0);
  const [target, setTarget] = useState(0);
  const [left, setLeft] = useState(0);
  const [right, setRight] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const t = randInt(3, 6);
    setTarget(t);
    // Ensure the sum of left and right exactly equals target * 2
    const offset = randInt(1, 2);
    setLeft(t + offset);
    setRight(t - offset);
    setDone(false);
  }, [round]);

  const moveRight = () => {
    if (done || left <= 0) return;
    sounds.click();
    setLeft(l => l - 1);
    setRight(r => r + 1);
    checkWin(left - 1, right + 1);
  };

  const moveLeft = () => {
    if (done || right <= 0) return;
    sounds.click();
    setLeft(l => l + 1);
    setRight(r => r - 1);
    checkWin(left + 1, right - 1);
  };

  const checkWin = (l, r) => {
    if (l === target && r === target) {
      setTimeout(() => { setDone(true); sounds.correct(); }, 200);
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div className="station-header"><h2>⚖️ Balance Scale</h2></div>
      <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: 16 }}>
        Move strawberries until both baskets have the EXACT same amount! Total is {target * 2}.
      </p>

      <div style={{ display: 'flex', gap: 20, justifyContent: 'center', alignItems: 'flex-end', height: 200 }}>
         {/* Left Basket */}
         <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontSize: '2rem', display: 'flex', flexWrap: 'wrap-reverse', width: 100, justifyContent: 'center', minHeight: 100, alignContent: 'flex-start' }}>
               {Array(left).fill(0).map((_, i) => <span key={i}>🍓</span>)}
            </div>
            <div style={{ background: 'var(--coral)', width: 120, height: 20, borderRadius: '0 0 10px 10px', marginTop: 10 }} />
            <button className="btn btn-outline btn-sm" style={{ marginTop: 10 }} onClick={moveRight} disabled={done}>Move Right ➡️</button>
         </div>
         
         <div style={{ width: 10, height: 150, background: 'var(--gold)', borderRadius: 5 }} />

         {/* Right Basket */}
         <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontSize: '2rem', display: 'flex', flexWrap: 'wrap-reverse', width: 100, justifyContent: 'center', minHeight: 100, alignContent: 'flex-start' }}>
               {Array(right).fill(0).map((_, i) => <span key={i}>🍓</span>)}
            </div>
            <div style={{ background: 'var(--blue)', width: 120, height: 20, borderRadius: '0 0 10px 10px', marginTop: 10 }} />
            <button className="btn btn-outline btn-sm" style={{ marginTop: 10 }} onClick={moveLeft} disabled={done}>⬅️ Move Left</button>
         </div>
      </div>

      {done && (
        <div style={{ marginTop: 30, animation: 'bounceIn 0.5s' }}>
          <p style={{ color: 'var(--green)', fontWeight: 700, fontSize: '1.2rem', marginBottom: 12 }}>
            🎉 Balanced! Both have exactly {target}!
          </p>
          <button className={`btn ${round < 2 ? 'btn-outline' : 'btn-green'}`} onClick={() => round < 2 ? setRound(r => r + 1) : onComplete()}>
            {round < 2 ? `Round ${round + 2} →` : '🏆 Challenge Complete!'}
          </button>
        </div>
      )}
      <div style={{ marginTop: 20, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Round {round + 1} / 3</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════
// Main SimulatePhase
// ═══════════════════════════════════════════════════
export default function SimulatePhase({ onComplete }) {
  const [station, setStation] = useState(0);

  useEffect(() => {
    playAudio(`sim_${station + 1}`);
    return () => stopNarration();
  }, [station]);

  const nextStation = useCallback(() => {
    stopNarration();
    if (station < 3) setStation(s => s + 1); 
  }, [station]);

  return (
    <div className="simulate-phase">
      <div className="simulate-header">
        <h3 className="simulate-label">🧪 Simulate</h3>
        <p className="simulate-sublabel">Explore and discover — interact with sharing and grouping!</p>
      </div>
      <div className="progress-dots">
        {STATIONS.map((s, i) => (
          <div key={i} className="simulate-dot-wrapper">
            <div className={`progress-dot ${i === station ? 'active' : i < station ? 'completed' : ''}`} />
            <span className="simulate-dot-label">{s.icon}</span>
          </div>
        ))}
      </div>
      <div className="glass-card" style={{ maxWidth: 820, width: '100%', animation: 'slideUp 0.4s ease' }}>
        {station === 0 && <Station1 onNext={nextStation} />}
        {station === 1 && <Station2 onNext={nextStation} />}
        {station === 2 && <Station3 onNext={nextStation} />}
        {station === 3 && <Station4 onComplete={onComplete} />}
      </div>
    </div>
  );
}
