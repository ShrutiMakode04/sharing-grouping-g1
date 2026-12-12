Technical Requirements Document (TRD)
Pie Charts — Basic Interpretation | Grade 5 Math
Intellia SG | Statistics & Data Analysis Strand

═══════════════════════════════════════════════════════════════════════════════

## 1. TECHNICAL OVERVIEW

This document specifies the architecture, component design, state management, data
models, simulation logic, gamification implementation, audio pipeline, and quality
standards for **"Pie Charts — Basic Interpretation" (Lesson 9.1)** within Intellia SG's
Grade 5 Math program.

The module is a React 18 application (Vite + JSX), structured to mirror the *actual
shipped source* of `https://github.com/dsamyak/equal` (verified directly — not just its
own PRD/TRD prose) file-for-file where the pattern transfers, and styled to match
`https://equal-tau.vercel.app/` pixel-for-pixel on design tokens. It will be embedded in
WordPress at:

  https://intelliasg.com/courses/grade-5-math/lessons/pie-charts-basic-interpretation/

Audio narration uses ElevenLabs exclusively (no browser Web Speech API fallback),
reusing the exact voice, model, and style-preset configuration shipped in the reference
module, tuned for an older (Grade 5) delivery register.

═══════════════════════════════════════════════════════════════════════════════

## 2. TECHNOLOGY STACK

  Layer              | Technology                  | Rationale
  -------------------|------------------------------|------------------------------------------
  UI Framework       | React 18.3.1 (JSX, Vite)     | Exact version match to `package.json` in the reference repo
  Build Tool         | Vite 6.0.0                    | Matches reference `vite.config.js`
  State Management   | `useState` (+ light prop drilling) | Reference's actual `App.jsx` uses plain `useState`, not `useReducer` — matched exactly, not the more elaborate pattern
  Styling            | Plain CSS, custom properties  | Reference ships **no Tailwind at runtime** despite its own TRD mentioning it — `index.css` is hand-written CSS variables. This TRD follows the real file, not the aspirational one.
  Icons              | lucide-react ^1.16.0          | Exact match to reference `package.json`
  Animation          | CSS keyframes + `requestAnimationFrame` for sector sweep | New: pie sectors need frame-driven angle interpolation, not just CSS transitions
  SVG Charts         | Inline SVG (hand-computed arc paths) | No charting library — matches the reference's "no external dep for visuals" philosophy
  Persistence        | `localStorage`, 24h resume    | Matches reference session pattern
  Audio (Primary)    | ElevenLabs API                | Same voice, same model as reference
  Audio (Playback)   | HTML5 `Audio` API             | Browser-native, matches reference
  Math               | Vanilla JS                    | No library required

═══════════════════════════════════════════════════════════════════════════════

## 3. PROJECT STRUCTURE

Verified against the actual `src/` tree in `dsamyak/equal` (flat, ~9 components + 4
utils — not the deeper `phases/simulations/quiz/gamification/shared` nesting that
repo's *own* TRD document describes but does not actually contain). This module follows
the real, shipped pattern, adding only the one genuinely new piece pie charts require:
a reusable chart-rendering component.

```
slicewise/
├── public/
│   ├── assets/
│   │   ├── audio/                        # Pre-generated ElevenLabs .mp3 files
│   │   │   ├── audio_wonder_hook_0.mp3
│   │   │   ├── audio_story_panel1_0.mp3 … panel6_0.mp3
│   │   │   ├── audio_station_a_instruction_0.mp3
│   │   │   ├── audio_station_b_instruction_0.mp3
│   │   │   ├── audio_station_c_instruction_0.mp3
│   │   │   ├── audio_correct_0.mp3 / audio_incorrect_0.mp3
│   │   │   ├── audio_reflect_prompt_0.mp3
│   │   │   └── … (every phrase in §8.3, pre-generated)
│   │   └── images/
│   │       ├── mascot-idle.svg / mascot-happy.svg / mascot-thinking.svg / mascot-celebrate.svg
│   │       └── world-map-bg.svg
├── src/
│   ├── main.jsx                          # React entry point
│   ├── App.jsx                           # Root: phase state (useState), journey bar, audio/home controls
│   ├── index.css                         # Design tokens + component styles (§11)
│   ├── components/
│   │   ├── FloatingSlices.jsx            # Ambient background (adapted from reference's FloatingNumbers — floats % signs & tiny pie glyphs instead of digits)
│   │   ├── IntroScreen.jsx               # Welcome + journey map preview + Start
│   │   ├── WonderPhase.jsx               # Hook animation + narration
│   │   ├── StoryPhase.jsx                # 6 illustrated panels (cast, §PRD §11.1)
│   │   ├── SimulatePhase.jsx             # Internally switches Station A → B → C (mirrors reference: one file, internal round state — not split into a `simulations/` subfolder)
│   │   ├── PieChartSVG.jsx               # NEW — reusable proportional pie/donut renderer, sector-sweep animation (§6)
│   │   ├── PlayPhase.jsx                 # World map + question flow + XP/streak/badge state
│   │   ├── QuestionRenderer.jsx          # Dispatches question object → archetype-specific render
│   │   └── ReflectPhase.jsx              # Journal + confidence check + certificate
│   └── utils/
│       ├── audio.js                      # ElevenLabs + HTML5 Audio playback engine
│       ├── audioMap.js                   # AUTO-GENERATED text → .mp3 path map
│       ├── narration.js                  # 1:1 parity text source (see §8.6)
│       └── questionBank.js               # Pools + procedural generator + shuffle + distractors (§5, §9)
├── scripts/
│   ├── generate_audio.js                 # Offline ElevenLabs pre-generation
│   └── clean_audio.js                    # Remove orphaned .mp3 files
├── api/
│   └── elevenlabs.js                     # Server-side proxy, if a hidden key is required
├── index.html
├── package.json
├── vite.config.js
└── .gitignore
```

═══════════════════════════════════════════════════════════════════════════════

## 4. APPLICATION STATE ARCHITECTURE

### 4.1 App.jsx — matches the reference's actual (simple) pattern exactly

```jsx
import { useState, useCallback, useEffect } from 'react';
import { stopNarration } from './utils/audio';
import FloatingSlices from './components/FloatingSlices';
import IntroScreen   from './components/IntroScreen';
import WonderPhase   from './components/WonderPhase';
import StoryPhase    from './components/StoryPhase';
import SimulatePhase from './components/SimulatePhase';
import PlayPhase     from './components/PlayPhase';
import ReflectPhase  from './components/ReflectPhase';

const PHASES = ['intro', 'wonder', 'story', 'simulate', 'play', 'reflect'];
const JOURNEY_ITEMS = [
  { icon: '🔍', label: 'Wonder' },
  { icon: '📖', label: 'Story' },
  { icon: '🧪', label: 'Simulate' },
  { icon: '🎮', label: 'Play' },
  { icon: '📓', label: 'Reflect' },
];

export default function App() {
  const [phase, setPhase] = useState('intro');
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [playStats, setPlayStats] = useState(null); // { xp, stars, streak, badges }

  const toggleAudio = useCallback(() => {
    setAudioEnabled(prev => { if (prev) stopNarration(); return !prev; });
  }, []);
  const goHome = useCallback(() => { stopNarration(); setPhase('intro'); setPlayStats(null); }, []);
  const restart = useCallback(() => { stopNarration(); setPhase('wonder'); setPlayStats(null); }, []);

  useEffect(() => () => stopNarration(), []);

  const phaseIndex = PHASES.indexOf(phase);
  const showJourney = phase !== 'intro';

  return (
    <>
      <FloatingSlices />
      <div className="app-container">
        <button className="audio-toggle-btn" onClick={toggleAudio}>{audioEnabled ? '🔊' : '🔇'}</button>
        {showJourney && <button className="home-btn" onClick={goHome}>🏠 Home</button>}
        {showJourney && (
          <div className="journey-bar">
            {JOURNEY_ITEMS.map((item, i) => {
              const stepPhaseIndex = i + 1;
              const isActive = phaseIndex === stepPhaseIndex;
              const isCompleted = phaseIndex > stepPhaseIndex;
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
                  <div className={`journey-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}>
                    <div className="journey-step-dot">{isCompleted ? '✓' : item.icon}</div>
                    <div className="journey-step-label">{item.label}</div>
                  </div>
                  {i < JOURNEY_ITEMS.length - 1 && (
                    <div className={`journey-connector ${phaseIndex > stepPhaseIndex ? 'filled' : ''}`} />
                  )}
                </div>
              );
            })}
          </div>
        )}
        {phase === 'intro'    && <IntroScreen onStart={() => setPhase('wonder')} audioEnabled={audioEnabled} onToggleAudio={toggleAudio} />}
        {phase === 'wonder'   && <WonderPhase onComplete={() => setPhase('story')} audioEnabled={audioEnabled} />}
        {phase === 'story'    && <StoryPhase onComplete={() => setPhase('simulate')} audioEnabled={audioEnabled} />}
        {phase === 'simulate' && <SimulatePhase onComplete={() => setPhase('play')} audioEnabled={audioEnabled} />}
        {phase === 'play'     && <PlayPhase onComplete={(stats) => { setPlayStats(stats); setPhase('reflect'); }} audioEnabled={audioEnabled} />}
        {phase === 'reflect'  && <ReflectPhase stats={playStats} onRestart={restart} onGoHome={goHome} audioEnabled={audioEnabled} />}
      </div>
    </>
  );
}
```

### 4.2 PlayPhase.jsx — internal state (owns gamification for its own session)

```
const [world, setWorld] = useState(0);                       // 0–9
const [worldScores, setWorldScores] = useState(Array(10).fill(null));
const [questionSet, setQuestionSet] = useState(() => generateWorldQuestions(0));
const [currentQuestion, setCurrentQuestion] = useState(0);
const [xp, setXp] = useState(0);
const [streak, setStreak] = useState(0);
const [maxStreak, setMaxStreak] = useState(0);
const [hintsUsed, setHintsUsed] = useState(0);
const [attemptCount, setAttemptCount] = useState(0);
const [badges, setBadges] = useState([]);
```

24-hour `localStorage` resume follows the identical pattern documented in §9.3 of the
reference TRD (`SESSION_KEY` swapped to `intellia_piecharts_v1`).

═══════════════════════════════════════════════════════════════════════════════

## 5. QUESTION DATA MODEL

### 5.1 Question Schema

```ts
interface Question {
  id:            string;            // e.g. "Q2_beach_0417" — generated, not catalogued
  type:          QuestionType;      // one of 10 archetypes
  world:         number;            // 0–9
  difficulty:    1 | 2 | 3;         // 1 = easy, 2 = medium, 3 = hard (see PRD §4.3 bands)

  // Chart data backing this question (always generated together)
  chart: {
    title:        string;
    categories:   string[];         // 3–6 labels
    values:       number[];         // raw counts, same length as categories
    total:        number;           // sum(values)
    percentages:  number[];         // rounded, sums to 100
  };

  characterName: string;            // from the global cast pool
  city:          string;            // paired with characterName
  questionText:  string;            // full narrated text
  visual:        'pieChart' | 'pieChartPair' | 'dataTable';

  options?:      (number | string)[]; // MCQ options, always includes correctAnswer
  hint1:         string;
  hint2:         string;
  explanation:   string;
  correctAnswer: number | string;
}

type QuestionType =
  | 'largest_smallest'     // Q1
  | 'read_value'           // Q2
  | 'compare_categories'   // Q3
  | 'true_false'           // Q4
  | 'match_chart_table'    // Q5
  | 'find_total'           // Q6
  | 'word_problem'         // Q7
  | 'benchmark_fraction'   // Q8
  | 'rank_categories'      // Q9
  | 'missing_percentage';  // Q10
```

### 5.2 Procedural Generator (utils/questionBank.js) — pools, not a static bank

```js
// ── Pools (mirrors the reference's actual sgNames/objects/containers/emojis pattern) ──
const cast = [
  { name: 'Sarah',     city: 'New York, USA',        female: true  },
  { name: 'Mike',      city: 'Toronto, Canada',      female: false },
  { name: 'John',      city: 'London, UK',           female: false },
  { name: 'Priya',     city: 'Mumbai, India',        female: true  },
  { name: 'Wei',       city: 'Beijing, China',       female: false },
  { name: 'Fatima',    city: 'Dubai, UAE',           female: true  },
  { name: 'Kwame',     city: 'Accra, Ghana',         female: false },
  { name: 'Valentina', city: 'Buenos Aires, Argentina', female: true },
  { name: 'Elena',     city: 'Madrid, Spain',        female: true  },
  { name: 'Yuki',      city: 'Tokyo, Japan',         female: true  },
  { name: 'Amara',     city: 'Lagos, Nigeria',       female: true  },
  { name: 'Liam',      city: 'Sydney, Australia',    female: false },
];

const themes = {
  sport:    { label: 'Favourite Sport',    categories: ['Football','Basketball','Tennis','Swimming','Cycling','Cricket'], emoji: ['⚽','🏀','🎾','🏊','🚴','🏏'] },
  fruit:    { label: 'Favourite Fruit',     categories: ['Mango','Apple','Banana','Orange','Grapes','Watermelon'],        emoji: ['🥭','🍎','🍌','🍊','🍇','🍉'] },
  pet:      { label: 'Pet Ownership',      categories: ['Dog','Cat','Fish','Bird','Rabbit','None'],                      emoji: ['🐶','🐱','🐟','🐦','🐰','—']  },
  transport:{ label: 'Way to School',      categories: ['Bus','Walk','Car','Bike','Train'],                              emoji: ['🚌','🚶','🚗','🚲','🚆'] },
  hobby:    { label: 'Weekend Hobby',      categories: ['Reading','Gaming','Art','Music','Sports'],                      emoji: ['📚','🎮','🎨','🎵','⚽'] },
  drink:    { label: 'Favourite Drink',    categories: ['Mango Juice','Orange Juice','Milk','Water','Lemonade'],         emoji: ['🥭','🍊','🥛','💧','🍋'] },
};

export function pick(arr)          { return arr[Math.floor(Math.random() * arr.length)]; }
export function pronoun(person)    { return person.female ? 'She' : 'He'; }

export function shuffleArray(array) {           // Fisher–Yates — identical to reference
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Generates an internally-consistent chart: random category subset + values that
// sum to a "nice" total appropriate to the difficulty band.
export function generateChart(difficulty = 1) {
  const themeKey = pick(Object.keys(themes));
  const theme = themes[themeKey];
  const nCats = difficulty === 1 ? pick([3, 4]) : difficulty === 2 ? pick([4, 5]) : pick([5, 6]);
  const categories = shuffleArray(theme.categories).slice(0, nCats);

  // Build values that sum to a round total and (band-appropriately) to friendly %s
  const total = difficulty === 1 ? pick([16, 20]) : difficulty === 2 ? pick([24, 32, 40]) : pick([40, 50, 60]);
  const values = distributeTotal(total, nCats, difficulty);         // helper: splits total into nCats parts
  const percentages = values.map(v => Math.round((v / total) * 100));

  const person = pick(cast);
  return {
    title: `${person.name}'s Class — ${theme.label}`,
    categories, values, total, percentages,
    characterName: person.name, city: person.city, pronoun: pronoun(person),
  };
}

export function generateDistractors(correct, pool, count = 3) {
  // Reference's exact ±1/±2/±3-offset strategy, generalised to work for both
  // raw counts and percentages (pool bounds passed in per-call)
  const distractors = new Set();
  const offsets = shuffleArray([-3, -2, -1, 1, 2, 3]);
  for (const offset of offsets) {
    const d = correct + offset;
    if (d >= pool.min && d <= pool.max && d !== correct && distractors.size < count) distractors.add(d);
  }
  while (distractors.size < count) {
    const d = correct + (distractors.size + 1);
    if (d <= pool.max && d !== correct) distractors.add(d);
  }
  return shuffleArray([correct, ...distractors]);
}

export function generateQuestion(type, difficulty, worldIndex) {
  const chart = generateChart(difficulty);
  // … one branch per QuestionType, each building questionText/options/hints/explanation
  // from `chart` — full branch listing omitted here for length; same authoring pattern
  // as the reference's per-type object literals in §5.2 of the reference TRD, just
  // computed instead of hand-written.
  return { id: `${type}_${Date.now()}_${Math.floor(Math.random()*999)}`, type, world: worldIndex, difficulty, chart, /* … */ };
}

export function generateWorldQuestions(worldIndex, count = 10) {
  const band = worldIndex <= 2 ? 1 : worldIndex <= 6 ? 2 : 3;
  const types = shuffleArray(Object.keys(QUESTION_WEIGHTS_BY_BAND[band]));
  const selected = Array.from({ length: count }, (_, i) => generateQuestion(types[i % types.length], band, worldIndex));
  return shuffleArray(selected);
}
```

═══════════════════════════════════════════════════════════════════════════════

## 6. PIECHARTSVG COMPONENT — THE NEW REUSABLE CHART RENDERER

Equal Groups never needed real angular geometry (its diagram was dots inside plain
circles). Pie charts do. This is the one component with no direct analogue in the
reference and is specified here in full, including the arc-path math and the
sector-sweep animation referenced in PRD §10.

### 6.1 Geometry helpers

```js
function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;   // -90 so 0° starts at 12 o'clock
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

// Returns an SVG path `d` string for a single sector, from startAngle to endAngle (deg)
function describeSector(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end   = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    `M ${cx} ${cy}`,
    `L ${start.x} ${start.y}`,
    `A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`,
    'Z',
  ].join(' ');
}

// Converts values[] into { startAngle, endAngle } per sector, cumulative
function computeSectors(values) {
  const total = values.reduce((a, b) => a + b, 0);
  let cursor = 0;
  return values.map(v => {
    const sweep = (v / total) * 360;
    const sector = { startAngle: cursor, endAngle: cursor + sweep };
    cursor += sweep;
    return sector;
  });
}
```

### 6.2 Component

```jsx
export default function PieChartSVG({
  categories, values, colors,           // colors: from the Okabe–Ito safe palette, §12.1
  patterns = true,                      // render texture fills in addition to colour
  animated = true,
  size = 260,
  showLegend = true,
  onSectorTap,                          // (categoryIndex) => void — for Station B "tap a slice"
}) {
  const r = size / 2 - 8;
  const cx = size / 2, cy = size / 2;
  const finalSectors = computeSectors(values);
  const [progress, setProgress] = useState(animated ? 0 : 1); // 0→1 sweep progress

  useEffect(() => {
    if (!animated) return;
    let raf;
    const start = performance.now();
    const DURATION = 900; // ms for the full sweep
    const tick = (now) => {
      const t = Math.min(1, (now - start) / DURATION);
      setProgress(easeOutCubic(t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [values]); // re-sweep whenever the underlying data changes (Station A "live build")

  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Pie chart: ${categories.join(', ')}`}>
      <defs>{patterns && PATTERN_DEFS /* <pattern> elements: dots / stripes / cross-hatch, §12.1 */}</defs>
      {finalSectors.map((sector, i) => {
        const animatedEnd = sector.startAngle + (sector.endAngle - sector.startAngle) * Math.min(1,
          Math.max(0, (progress * 360 - sector.startAngle) / (sector.endAngle - sector.startAngle)));
        return (
          <path
            key={i}
            d={describeSector(cx, cy, r, sector.startAngle, Math.max(sector.startAngle, animatedEnd))}
            fill={patterns ? `url(#pattern-${i})` : colors[i]}
            stroke="var(--bg-dark)" strokeWidth="2"
            className="pie-sector"
            onClick={() => onSectorTap?.(i)}
            tabIndex={onSectorTap ? 0 : -1}
            aria-label={`${categories[i]}: ${values[i]}`}
          />
        );
      })}
    </svg>
  );
}
```

**Sweep behaviour:** sectors reveal **in order, clockwise from 12 o'clock**, each easing
in over ~900ms total for the whole chart (not per sector) — matching PRD §10's "clock
hand" description. Re-triggers automatically whenever `values` changes, which is exactly
what makes Station A's "watch the chart grow as you sort" mechanic work: the same
component instance just receives new `values` each time a token is dropped.

### 6.3 Legend
Rendered as a separate flex list below/beside the SVG (not inside it, for tap-target
size): swatch (pattern-filled, ≥20×20px) + label + value/percentage, `aria-hidden` on the
swatch since the label text already carries the information.

═══════════════════════════════════════════════════════════════════════════════

## 7. SIMULATION STATION SPECS

### 7.1 SimulatePhase.jsx — internal station switcher

```
const [station, setStation] = useState(0);        // 0=Sort&Build, 1=Match, 2=Read&Answer
const [round, setRound] = useState(0);
const [stationsComplete, setStationsComplete] = useState([false, false, false]);
const [stationBPerfect, setStationBPerfect] = useState(true); // for the Sharp Eye badge
```

### 7.2 Station A — "Sort & Build the Pie"

```
State:
  const [chart, setChart]         = useState(() => generateChart(1));
  const [placed, setPlaced]       = useState(Array(chart.categories.length).fill(0));
  const [tokenPool, setTokenPool] = useState(buildTokenPool(chart));  // one emoji per unit value

Interaction:
  Drag (react DnD via native HTML5 drag events — no external DnD library, matches
  reference's dependency-light approach) or tap-to-select → tap-bin fallback.
  onDrop(binIndex): placed[binIndex] += 1; token removed from pool; `chart.values` for
  the live <PieChartSVG> prop is derived directly from `placed`, so the chart animates
  a new sweep on every single token drop (not just at the end).

Completion:
  tokenPool.length === 0 → "Check" button appears → compare `placed` to `chart.values`
  → correct: mascot celebrates, legend labels fade in, badge-eligibility flag set.

Rounds (4, randomised theme + counts each time — never the same session twice):
  generateChart(1) called fresh per round from the pool in §5.2.
```

### 7.3 Station B — "Match the Chart"

```
State:
  const [dataTable, setDataTable]     = useState(() => generateChart(round));
  const [candidateCharts, setCandidateCharts] = useState(() => buildCandidates(dataTable)); // 1 correct + 3 plausible distractors
  const [selected, setSelected]       = useState(null);

buildCandidates(dataTable):
  - Candidate 0 = correct proportions.
  - Candidate 1 = two categories' values swapped (classic "reading the wrong row" error).
  - Candidate 2 = one category shifted ±15% of total, rebalanced across the rest.
  - Candidate 3 = correct categories, values reversed order (largest ↔ smallest flipped).
  Order of the 4 cards is shuffled so the correct one isn't positionally predictable.

Round 3 variant — "tap the slice, not the card":
  Renders one interactive <PieChartSVG onSectorTap={...}> and asks "Tap the biggest
  slice" / "Tap the slice for {category}" directly — exercises a different sub-skill
  (reading directly off a chart vs. matching two representations).

Feedback: correct → green glow + confetti; wrong → shake + hint referencing the
specific category that gives it away. A miss on Round 1 or 2 sets stationBPerfect=false
(gates the 🎯 Sharp Eye badge).
```

### 7.4 Station C — "Read & Answer the Data"

```
State:
  const [chart, setChart]     = useState(() => generateChart(roundBand));
  const [prompt, setPrompt]   = useState(() => buildPrompt(chart, roundBand)); // one of the fill-blank/compare/rank formats in PRD §6.3
  const [inputValue, setInputValue] = useState('');
  const [showTable, setShowTable]   = useState(false);   // "Show me the numbers" toggle

Layout: <PieChartSVG> (fully labelled, percentages shown) + prompt text + either
  <NumberPad> (numeric entry) or a small MCQ option row, depending on prompt type.

Rounds: 3, banded Easy → Medium → Hard (band 3 only unlocks the percentage-of-total
  reasoning prompt, e.g. "40 students, 50% chose Mango Juice — how many is that?").
```

═══════════════════════════════════════════════════════════════════════════════

## 8. AUDIO PIPELINE (ElevenLabs — reused pipeline, retuned register)

### 8.1 Voice Configuration (identical provider/model/voice to the reference)

  Voice Name:   Alice
  Voice ID:     Xb7hH8MSUJpSbSDYk0k2
  Model:        eleven_multilingual_v2
  API Key Var:  VITE_ELEVENLABS_API_KEY (.env.local)

### 8.2 Speech Style Settings

  Style         | stability | similarity_boost | style_exaggeration | Note
  --------------|-----------|-------------------|---------------------|------------------------------
  statement     |   0.75    |       0.75        |        0.0          | same as reference
  instruction   |   0.78    |       0.75        |        0.05         | slightly less exaggerated — Grade 5, not Grade 1
  question      |   0.60    |       0.80        |        0.3          | same as reference
  encouragement |   0.55    |       0.85        |        0.5          | dialed back from 0.6 — "nice work," not "amazing superstar!"
  emphasis      |   0.85    |       0.70        |        0.1          | same as reference
  thinking      |   0.65    |       0.80        |        0.2          | same as reference
  celebration   |   0.45    |       0.90        |        0.7          | dialed back slightly from 0.8

### 8.3 Offline Pre-generation Script (scripts/generate_audio.js) — sample phrases

```js
const phrases = [
  // Wonder
  { text: "Sarah asked her whole class one question: how do you get to school?", style: 'thinking' },
  { text: "Twenty-two answers came back. How can she show all of them in one picture?", style: 'question' },
  { text: "Let's find out what a pie chart can tell us!", style: 'encouragement' },

  // Story panels
  { text: "A pie chart takes one whole class of answers and splits it into slices.", style: 'statement' },
  { text: "Every pie chart has a title, a legend, and labels for each category.", style: 'emphasis' },
  { text: "The biggest slice is the most popular answer. Kwame's class loves mango!", style: 'statement' },
  { text: "The smallest slice is the least popular answer.", style: 'statement' },
  { text: "Twelve chose the bus, eight chose walking. That's four more for the bus.", style: 'emphasis' },
  { text: "Half of the pie is fifty percent. A quarter is twenty-five percent.", style: 'emphasis' },

  // Simulate instructions
  { text: "Drag each vote into its bin and watch the pie chart grow!", style: 'instruction' },
  { text: "Which pie chart really matches this data table? Tap to choose.", style: 'instruction' },
  { text: "Read the chart carefully, then answer the question.", style: 'instruction' },

  // Feedback
  { text: "Nice work! You read that chart perfectly.", style: 'celebration' },
  { text: "Not quite — let's look at the chart again together.", style: 'encouragement' },

  // Reflect
  { text: "What surprised you most about today's data?", style: 'thinking' },
  { text: "Lesson complete! You're a certified Data Explorer.", style: 'celebration' },

  // Badge unlocks
  { text: "Badge unlocked! Chart Builder — you finished all three stations!", style: 'celebration' },
  { text: "Badge unlocked! Pie Chart Pro — great reading!", style: 'celebration' },
];
```

### 8.4 Frontend Audio Engine — identical logic to the reference's `useAudio`/`utils/audio.js`
Static-map check → in-memory cache check → dynamic ElevenLabs fetch (silent skip if no
API key) → HTML5 `Audio` playback with eager preload of the next segment. See reference
§8.4 for the exact function bodies; reused verbatim, only the phrase set changes.

### 8.5 Narration Synchronisation (1:1 Parity Rule)
Identical policy to the reference: any on-screen narrated string change requires
updating `generate_audio.js`, re-running the pre-gen script, and updating the matching
UI text — enforced by convention/PR review, not tooling, exactly as in the reference.

═══════════════════════════════════════════════════════════════════════════════

## 9. RANDOMISATION ENGINE

- **Fisher–Yates shuffle** — identical implementation to the reference (§5.2 above).
- **Chart generation** (`generateChart`) — new for this topic: produces internally
  consistent category/value/percentage sets per difficulty band (§5.2).
- **Distractor generation** — reference's ±1/±2/±3 offset strategy, generalised to
  operate on either raw counts or percentages depending on question type.
- **Session composition**: each 10-question world draws a balanced spread across the
  band-appropriate archetype set (`QUESTION_WEIGHTS_BY_BAND`), then shuffles final order.
- **No-repeat guarantee**: because charts and wording are generated (not selected from a
  fixed list), the probability of two sessions producing an identical question is
  effectively zero — this satisfies the "every question must be random" requirement
  structurally, not by chance.
- **24-hour session persistence**: identical pattern to reference §9.3, key renamed
  `intellia_piecharts_v1`.

═══════════════════════════════════════════════════════════════════════════════

## 10. GAMIFICATION IMPLEMENTATION

### 10.1 XP & Stars (formulas reused verbatim from the reference for product-line consistency)

```js
export function calcXP(attemptNumber, hintsUsed, streak) {
  const base = attemptNumber === 1 ? 10 : hintsUsed > 0 ? 5 : 7;
  const streakBonus = streak >= 5 ? 5 : 0;
  return base + streakBonus;
}
export function calcStars(correct, total = 10) {
  if (correct >= 9) return 3;
  if (correct >= 7) return 2;
  if (correct >= 5) return 1;   // world-unlock gate
  return 0;
}
```

### 10.2 Badge Engine (utils/badgeEngine.js)

```js
export const BADGES = [
  { id: 'data_explorer',  label: '🏅 Data Explorer',  condition: s => s.phaseComplete.wonder && s.phaseComplete.story },
  { id: 'chart_builder',  label: '🥈 Chart Builder',  condition: s => s.simStationsComplete.every(Boolean) },
  { id: 'pie_chart_pro',  label: '🥇 Pie Chart Pro',  condition: s => s.worldScores.reduce((a,w)=>a+(w||0),0) >= 80 },
  { id: 'perfect_slice',  label: '💎 Perfect Slice',  condition: s => s.worldScores.some(w => w === 10) },
  { id: 'streak_star',    label: '🔥 Streak Star',    condition: s => s.maxStreak >= 10 },
  { id: 'globe_trotter',  label: '🌍 Globe Trotter',  condition: s => Object.values(s.phaseComplete).every(Boolean) },
  { id: 'sharp_eye',      label: '🎯 Sharp Eye',      condition: s => s.stationBPerfect === true },
  { id: 'fraction_finder',label: '🧮 Fraction Finder',condition: s => (s.benchmarkCorrect || 0) >= 5 },
];

export function checkBadges(state) {
  return BADGES.filter(b => !state.badges.includes(b.id) && b.condition(state)).map(b => b.id);
}
```

═══════════════════════════════════════════════════════════════════════════════

## 11. CSS DESIGN TOKENS (copied verbatim from the reference's shipped `index.css`)

```css
:root {
  --bg-dark: #0a0a2e;           --bg-card: rgba(30, 30, 100, 0.7);
  --bg-card-solid: #1a1a5e;     --purple-deep: #2d1b69;
  --purple-mid: #4a2c8a;        --purple-light: #7c5cbf;
  --blue-deep: #1a237e;         --blue-mid: #283593;      --blue-bright: #3f51b5;
  --gold: #ffc107;              --gold-light: #ffd54f;    --gold-dark: #f9a825;
  --green: #4caf50;             --green-light: #81c784;
  --red: #ef5350;               --red-light: #ef9a9a;     --coral: #ff7043;
  --white: #ffffff;
  --text-primary: #ffffff;      --text-secondary: rgba(255,255,255,0.7);
  --text-muted: rgba(255,255,255,0.4);
  --font-display: 'Fredoka', sans-serif;   --font-body: 'Nunito', sans-serif;
  --radius-sm: 8px; --radius-md: 16px; --radius-lg: 24px; --radius-xl: 32px; --radius-full: 9999px;
  --shadow-glow: 0 0 30px rgba(124, 92, 191, 0.3);
  --shadow-card: 0 8px 32px rgba(0,0,0,0.3);
  --shadow-button: 0 4px 15px rgba(0,0,0,0.3);
  --transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
```

Background gradient, `.glass-card`, `.btn*`, `.journey-bar`, `.question-card`,
`.options-grid`, `.mascot`, `.feedback-overlay`, `.xp-popup`, `.score-circle`,
`.certificate-card`, `.confetti-*`, and every keyframe (`bounceIn`, `shake`, `celebrate`,
`wobble`, `floatUp`, `fadeIn`, `correctPulse`, `pulse`, `slideUp`, `confettiFall`) are
**reused verbatim** — copy `index.css` from the reference repo unmodified, then append
only the new rules below.

### 11.1 New rules for this module

```css
/* Pie sector base + tap affordance */
.pie-sector { transition: filter 0.2s ease, transform 0.2s ease; cursor: pointer; }
.pie-sector:hover, .pie-sector:focus-visible { filter: brightness(1.15); transform-origin: center; }
.pie-sector.tapped { animation: sectorPulse 0.4s ease; }
@keyframes sectorPulse { 0% { transform: scale(1); } 50% { transform: scale(1.04); } 100% { transform: scale(1); } }

/* Live-build token tray (Station A) */
.token-tray { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; padding: 16px; }
.vote-token { font-size: 1.8rem; cursor: grab; transition: var(--transition); touch-action: none; }
.vote-token.selected { transform: scale(1.2); filter: drop-shadow(0 0 8px var(--gold)); }
.bin { min-width: 90px; min-height: 90px; border: 2px dashed rgba(255,255,255,0.25); border-radius: var(--radius-md); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
.bin.drag-over { border-color: var(--gold); background: rgba(255,193,7,0.08); }
.bin-count-badge { font-family: var(--font-display); font-weight: 700; color: var(--gold-light); }

/* Chart-match cards (Station B) */
.chart-candidate { border-radius: var(--radius-lg); padding: 12px; border: 2px solid rgba(255,255,255,0.1); transition: var(--transition); }
.chart-candidate.selected { border-color: var(--gold); }
.chart-candidate.correct-reveal { border-color: var(--green); animation: correctPulse 0.5s ease; }
.chart-candidate.wrong-reveal { border-color: var(--red); animation: shake 0.4s ease; }

/* "Show me the numbers" toggle (Station C) */
.data-table-toggle { background: none; border: 1px solid rgba(255,255,255,0.2); border-radius: var(--radius-full); padding: 8px 18px; color: var(--text-secondary); font-family: var(--font-body); cursor: pointer; }
```

═══════════════════════════════════════════════════════════════════════════════

## 12. ACCESSIBILITY

Pie charts fail closed on colour-only encoding, so this module adds requirements the
reference (dot-diagrams, not colour-coded charts) didn't need:

### 12.1 Colour-blind-safe categorical palette
Base hues from the published Okabe–Ito 8-colour categorical palette (chosen for
deuteranopia/protanopia/tritanopia distinguishability), lightness-adjusted to sit
legibly on the dark cosmic background:

  Slot | Hex       | Pattern fill (in addition to hue)
  -----|-----------|----------------------------------
  1    | #F0A202   | solid
  2    | #56B4E9   | diagonal stripes
  3    | #009E73   | dots
  4    | #F0E442   | cross-hatch
  5    | #0072B2   | solid (darker, used for 5th/6th category only)
  6    | #D55E00   | diagonal stripes (reversed angle)

Every `<PieChartSVG>` sector renders **both** its colour and its pattern fill by default
(`patterns=true`); never hue alone.

### 12.2 Additional requirements
- Every sector is independently `tabIndex`-focusable with a visible focus ring and an
  `aria-label` of `"{category}: {value}"`.
- Narration includes an opt-in **"read the chart"** action distinct from instruction
  narration — reads all `category — value` pairs in descending order on request.
- All Equal-Groups baseline requirements carry over unchanged: ≥44×44px tap targets,
  WCAG AA text contrast, full keyboard nav (Tab + Enter), drag interactions always have
  a tap-to-select/tap-to-place fallback.

═══════════════════════════════════════════════════════════════════════════════

## 13. COMPONENT PROP CONTRACTS

  Component        | Props | Returns
  ------------------|-------|--------
  `PieChartSVG`     | `{ categories, values, colors?, patterns?, animated?, size?, showLegend?, onSectorTap? }` | Inline SVG, responsive, sweep-animated
  `QuestionRenderer`| `{ question: Question, onAnswer: (a) => void, hints: number }` | Type-specific question UI
  `FeedbackOverlay` | `{ isCorrect: boolean, explanation?: string, xpEarned: number, onContinue: () => void }` | Animated modal (bounceIn / shake)
  `Mascot`          | `{ mood: 'idle'\|'happy'\|'thinking'\|'celebrating'\|'encouraging' }` | Reused unchanged from reference
  `NumberPad`       | `{ max, value, onChange, onSubmit }` | Reused unchanged from reference
  `WorldMap`        | `{ worldScores, currentWorld, onSelectWorld }` | Horizontal scroll, 10 worlds, lock icons
  `BadgePanel`      | `{ badges: string[], newBadgeId? }` | Badge grid + unlock toast

═══════════════════════════════════════════════════════════════════════════════

## 14. RESPONSIVE DESIGN

Identical breakpoints and stacking rules to the reference (768px tablet, 480px phone),
plus:

```css
@media (max-width: 768px) {
  .token-tray { gap: 6px; }
  .vote-token { font-size: 1.4rem; }
  .bin { min-width: 70px; min-height: 70px; }
  .chart-candidate { padding: 8px; }
}
```

═══════════════════════════════════════════════════════════════════════════════

## 15. PERFORMANCE REQUIREMENTS

  Metric                          | Target
  ---------------------------------|------------------
  Initial load time                | < 2 seconds (Vite production build)
  Time to first meaningful paint   | < 1 second
  Pie-chart sweep animation        | 60 fps (rAF-driven, GPU-cheap path redraws)
  Memory usage                     | < 60 MB
  Bundle size (gzipped)            | < 650 KB (slightly above reference's 600KB budget — accounts for the new PieChartSVG + pattern defs)
  Lighthouse Performance score     | ≥ 90
  Lighthouse Accessibility score   | ≥ 90
  ElevenLabs pre-gen audio TTFB    | 0 ms (static assets)
  ElevenLabs dynamic audio TTFB    | < 2 seconds

═══════════════════════════════════════════════════════════════════════════════

## 16. BROWSER & DEVICE SUPPORT

Identical support matrix to the reference: Chrome 110+, Safari 15+ (iPad — primary),
Firefox 110+, Edge 110+, Android Chrome, iOS Safari 15+ full support; IE11 unsupported.
Primary test device: iPad 768px touch. Secondary: desktop Chrome 1280px+. Tertiary:
iPhone 375px stacked.

═══════════════════════════════════════════════════════════════════════════════

## 17. WORDPRESS EMBEDDING (Intellia SG)

```html
<!-- Option A — CDN bundle (preferred) -->
<div id="piecharts-app"></div>
<script src="https://cdn.intelliasg.com/lessons/pie-charts-basic-interpretation.js"></script>

<!-- Option B — iframe -->
<iframe
  src="https://lessons.intelliasg.com/grade5/pie-charts-basic-interpretation"
  width="100%" height="780px" frameborder="0"
  allow="autoplay; microphone"
  style="border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.12);">
</iframe>
```
Dimensions and page-integration rules identical to the reference (§15 there).

═══════════════════════════════════════════════════════════════════════════════

## 18. QUALITY ASSURANCE CHECKLIST

  Category      | Test Case                                                    | Status
  ---------------|---------------------------------------------------------------|-------
  Audio          | Pre-generated .mp3 plays for every phase narration line       | TBD
  Audio          | Silent skip (no crash) when API key absent                    | TBD
  Charts         | `PieChartSVG` renders correctly for 3–6 categories, values summing to any total | TBD
  Charts         | Sector sweep completes in order, clockwise, ~900ms total      | TBD
  Charts         | Every sector has both colour and pattern fill                 | TBD
  Questions      | All 10 archetypes render without error                        | TBD
  Questions      | MCQ always includes the correct answer among options          | TBD
  Questions      | Two consecutive sessions never produce an identical chart+wording pair | TBD
  Simulations    | Station A: drag + tap fallback both work; chart re-sweeps on every drop | TBD
  Simulations    | Station B: chart-matching + direct sector-tap variant both work | TBD
  Simulations    | Station C: NumberPad + "show me the numbers" toggle both work | TBD
  Gamification   | XP, stars, all 8 badges unlock at documented conditions       | TBD
  Gamification   | World unlock gate (≥5/10) enforced                            | TBD
  Persistence    | 24h resume restores correct phase/world/question              | TBD
  Responsive     | Correct layout at 768px / 480px / 1280px                       | TBD
  Accessibility  | Colour-blind simulation (deuteranopia/protanopia/tritanopia) passes on all sectors | TBD
  Accessibility  | Keyboard nav reaches every sector, bin, and option              | TBD
  Performance    | Lighthouse Performance ≥ 90, bundle < 650KB gzipped            | TBD
  Curriculum     | LO1–LO7 covered across Story + Simulate + Play                | TBD

═══════════════════════════════════════════════════════════════════════════════

## 19. AUDIO FILE MANAGEMENT WORKFLOW

Identical process to the reference (§17 there): add phrase → run
`node scripts/generate_audio.js` → verify playback → auto-updated `audioMap.js` →
match UI text exactly → update `narration.js` → optional `clean_audio.js` → commit
`.mp3` + `audioMap.js` + component changes together.

═══════════════════════════════════════════════════════════════════════════════

## 20. DEPLOYMENT PIPELINE

  Step | Action
  -----|--------------------------------------------------------------------
  1    | `npm install`
  2    | `node scripts/generate_audio.js` (pre-generate all phase .mp3 files)
  3    | `npm run build` (Vite production bundle)
  4    | Upload `dist/` to CDN or Vercel (preview deploy)
  5    | QA pass on preview URL (full checklist, §18)
  6    | Embed into WordPress via Option A or B (§17)
  7    | Final QA on `intelliasg.com/courses/grade-5-math/lessons/pie-charts-basic-interpretation/`
  8    | Set lesson status = Live in LearnPress LMS
  9    | Verify `ELEVENLABS_API_KEY` set in production environment

═══════════════════════════════════════════════════════════════════════════════

Document Version:    1.0 | July 2026
Product:             Intellia SG — Grade 5 Math, Lesson 9.1
Lesson Title:        Pie Charts — Basic Interpretation
Curriculum:          Global Grade 5 Mathematics — Statistics & Data Analysis
Reference UI:        https://equal-tau.vercel.app/
Reference Repo:      https://github.com/dsamyak/equal (verified against actual source, not only its own PRD/TRD prose)
Audio Pipeline:      ElevenLabs — Voice: Alice (Xb7hH8MSUJpSbSDYk0k2), eleven_multilingual_v2
Technical Lead:      Intellia Engineering Team
Curriculum Refs:     Singapore MOE Primary Mathematics Syllabus (2021, Revised) — Data Analysis strand
                     UK National Curriculum KS2 — Statistics (Year 5–6)
                     CBSE/NCERT Mathematics — Class 5 Data Handling
                     Companion Document: pie_charts_basic_interpretation_prd.md
Course Page (target):https://intelliasg.com/courses/grade-5-math/
Lesson URL (target): https://intelliasg.com/courses/grade-5-math/lessons/pie-charts-basic-interpretation/
