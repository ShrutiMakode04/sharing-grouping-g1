# Product Requirements Document (PRD)

# Pie Charts — Basic Interpretation | Grade 5 Math
**Intellia SG | Statistics & Data Analysis Strand | Global Primary Mathematics Curriculum**

═══════════════════════════════════════════════════════════════════════════════

## 1. Executive Summary

**SliceWise** is a gamified, story-driven, simulation-based web lesson that teaches Grade 5
students (ages 10–11) how to **read and interpret pie charts** — identifying categories,
comparing sector sizes, finding largest/smallest shares, and relating simple slices to
friendly fractions and percentages. It is built as **Lesson 9.1** inside Intellia SG's
Grade 5 Math course, sitting in the same product family as **Equal Groups — Introduction
to Multiplication & Division (Grade 1, Lesson 4.1)**, whose live build
(`equal-tau.vercel.app`, repo `github.com/dsamyak/equal`) is the **mandatory UI/UX and
architectural reference** for this product. Every visual, interaction, and structural
decision below is written to *resonate exactly* with that reference — same design tokens,
same six-phase learner journey, same gamification math, same audio pipeline — adapted to
a new topic, an older age band, and a genuinely global cast of characters.

The lesson frames pie-chart reading through **"The World Data Explorers Club"**: twelve
Grade 5 students from twelve different countries who video-call each other to compare
survey results from their own classrooms. Every simulation, story panel, and practice
question is procedurally generated, so **no two students — and no two attempts by the
same student — see identical numbers, categories, or wording.**

═══════════════════════════════════════════════════════════════════════════════

## 2. Product Vision & Goals

**Vision:** A ten-minute, tablet-first micro-lesson that makes an abstract statistics
skill (reading proportional data) feel like a global scavenger hunt — visually rich,
narratively warm, and endlessly replayable because every question is randomised.

### 2.1 Business Goals
- Ship Lesson 9.1 of Intellia SG's Grade 5 Math course as a self-contained module,
  embeddable in WordPress/LearnPress exactly like Lesson 4.1.
- Establish a repeatable "Simulate → Play → Reflect" pattern so future Grade 5 statistics
  lessons (bar graphs, line graphs, averages) can reuse this same engine.
- Increase lesson completion rate and repeat-play rate (randomised content rewards replay).

### 2.2 Learner Goals
- Confidently read any pie chart: title, legend, categories, and values.
- Compare parts of a whole without needing to compute angles or construct charts.
- See math as something classmates *around the world* actually use and discuss.
- Feel a sense of progress and reward (XP, stars, badges, a 10-world map) independent of
  getting every question right the first time.

### 2.3 Non-Goals
See **§14 Out of Scope** — this lesson explicitly does not teach pie chart *construction*
(protractor/degree work), which belongs to a later, harder lesson.

═══════════════════════════════════════════════════════════════════════════════

## 3. Target Users

| Persona | Description | Needs |
|---|---|---|
| **Primary: Grade 5 Student** | Age 10–11, global, tablet or Chromebook in a classroom or at home, reading level varies | Short attention span per phase (2–4 min), large tap targets, read-aloud support, instant feedback, visible rewards |
| **Secondary: Classroom Teacher** | Assigns the lesson, may project it, wants curriculum-aligned coverage | Clear learning objectives, printable-friendly Reflect summary, no login friction, works on a shared classroom iPad |
| **Secondary: Parent (home learner context)** | Supervises but doesn't teach the content directly | Audio narration so a non-fluent-reading child can follow independently, visible progress/certificate to show for it |
| **Tertiary: Intellia Content/Eng Team** | Maintains the module post-launch | Predictable file structure identical to Equal Groups, so the same team can extend it without relearning conventions |

═══════════════════════════════════════════════════════════════════════════════

## 4. Curriculum Alignment (Global)

"Basic pie-chart interpretation" is genuinely a **global Grade 5 topic** — but its exact
grade placement differs by system, and one nuance is worth flagging explicitly because
Intellia SG's home syllabus is Singapore MOE:

> **Singapore MOE note:** Under the *pre-2021* Primary Mathematics syllabus, Pie Charts sat
> in the Primary 6 "Data Analysis" chapter. The **2021-revised MOE syllabus (phased in
> through 2026) moved Pie Charts to Primary 4**, alongside Nets of Solids, to lighten the
> historically content-heavy P5 year. This lesson is positioned as **Grade 5 global
> enrichment / consolidation** — reinforcing and globalising a skill Singapore learners
> meet slightly earlier, while matching the many other systems below that teach it at
> Grade 5/Year 5. Recommend the content team confirm the final grade label against
> Intellia SG's own published scope and sequence before launch.

| Curriculum | Placement | What it covers at this level |
|---|---|---|
| Singapore MOE Primary Mathematics (2021 revised) | Primary 4, Data Analysis strand | Reading pie charts with categories, fractions, percentages |
| Singapore MOE (pre-2021, legacy) | Primary 6, Data Analysis | Same skill, one level up |
| UK National Curriculum (KS2) | Year 5–6, Statistics | "Interpret and present data using... pie charts" |
| Ireland Primary Maths Curriculum | 5th Class, Data & Chance | Pie chart interpretation practice |
| CBSE / NCERT (India) | Class 5 Data Handling (intro) → full construction in Class 7–8 | Class 5 introduces reading pie/circle graphs for direct-value questions (most/least popular, differences); construction with a protractor is deferred to Class 7–8 |
| US state frameworks (Common Core states) | Grade 5 enrichment / many Grade 5 textbook chapters, ahead of the fuller CCSS 6.SP treatment | Circle graphs as an extension of fractions/percent-of-a-whole work |

### 4.1 Learning Objectives

| # | Objective |
|---|---|
| LO1 | Recognise a pie chart as a way of showing how a whole splits into categories; identify its title, category labels, and legend/key. |
| LO2 | Read the value (count, fraction, or percentage) shown for a labelled sector directly from the chart. |
| LO3 | Identify the largest and smallest category in a pie chart by comparing sector sizes. |
| LO4 | Compare two categories using "more than / fewer than / the same as," and find the numeric difference between them. |
| LO5 | Relate simple visual slice sizes to friendly benchmark fractions and percentages (½ = 50%, ¼ = 25%, whole = 100%) — **no protractor or degree computation.** |
| LO6 | Use the parts and the whole shown in a chart to find an unknown part or the overall total, where all values are whole numbers or benchmark percentages. |
| LO7 | Interpret pie-chart data in real-world, cross-country contexts and describe findings using data vocabulary (category, data, survey, proportion, compare). |

### 4.2 Vocabulary Focus
pie chart · circle graph · sector / slice / wedge · whole · category · legend / key ·
percentage · fraction · proportion · largest / most popular · smallest / least popular ·
compare · difference · data · survey · altogether / total · half / quarter / third

### 4.3 Difficulty Bands (mirrors Equal Groups' easy/medium/hard number-range pattern)

| Band | Categories per chart | Totals | Percentage style |
|---|---|---|---|
| Easy | 3–4 | ≤ 20 | Round benchmarks only: 25%, 50%, 75%, 100% |
| Medium | 4–5 | ≤ 40 | Multiples of 10%, plus 25%/75% |
| Hard | 5–6 | ≤ 60 | Includes non-round values (e.g. 15%, 35%); reverse "find the count from a percentage" problems; one missing-category problems (find the 4th share when 3 are given and all must sum to 100%) |

═══════════════════════════════════════════════════════════════════════════════

## 5. The Six-Phase Learner Journey ("Intellia Model")

Identical phase spine to Equal Groups — **Intro → Wonder → Story → Simulate → Play →
Reflect** — tracked by the same top **Journey Bar** (🔍 Wonder · 📖 Story · 🧪 Simulate ·
🎮 Play · 📓 Reflect), with the same 🔊/🔇 audio toggle and 🏠 Home button fixed top-left/
top-right. Phases are gated: a phase cannot be skipped until the previous one completes.

### Phase 0 — Intro
Welcome screen: lesson badge ("Grade 5 · Statistics"), title, one-line hook, a compact
journey map preview (five icons + labels), and a single **Start** button. Matches
`IntroScreen` in the reference exactly in layout and tone, re-copywritten for this topic.

### Phase 1 — Wonder (hook, ~30–45s)
A single provocative question animates in, narrated, no chart shown yet:
> *"Sarah asked her whole class one question: 'How do you get to school?' Twenty-two
> answers came back. How can she show all twenty-two answers... in one single picture?"*

A question-mark orb reveals into a preview of a pie chart silhouette (no labels yet) as
the hook line "Let's find out what a pie chart can tell us!" plays.

### Phase 2 — Story (narrative teaching, ~2–3 min, 6 panels)
Illustrated panels carried by the World Data Explorers Club cast (see §11.1), each
introducing one vocabulary term or reading skill, in this sequence:

| Panel | Character / Setting | Teaches |
|---|---|---|
| 1 | Sarah, New York — she shows her class's "How I Get to School" pie chart | What a pie chart is: one whole, split into slices |
| 2 | Wei, Beijing — shares his class's "Favourite Weekend Activity" chart | Title, legend, category labels |
| 3 | Kwame, Accra — his class's "Favourite Fruit" chart, biggest slice = mango | Largest / most popular category |
| 4 | Priya, Mumbai — her class's chart has a tiny "Other" slice | Smallest / least popular category |
| 5 | John, London — compares two slices ("12 chose bus, 8 chose walking — 4 more chose the bus") | Comparing categories, finding the difference |
| 6 | Full cast video-call — half the pie is one colour, and "half" is linked to "50%" | Benchmark fraction ↔ percentage sense |

### Phase 3 — Simulate (hands-on CPA stations, ~4–5 min)
Three stations, Concrete → Pictorial → Abstract. Fully detailed in **§6**.

### Phase 4 — Play ("IntelliPlay™", ~3–5 min)
Procedurally generated practice across a 10-world map themed on the cast's home
countries. Fully detailed in **§7**.

### Phase 5 — Reflect (~1 min)
Score circle, a one-tap "what surprised you?" mini-journal (3–4 tappable options plus a
free "something else" option), a confidence self-check (😕 / 🙂 / 😄, matching the
reference's confidence-grid pattern), then a **certificate card** ("Data Explorer
Certified!") with stats (XP, stars, streak) and confetti, plus Restart / Home actions.

═══════════════════════════════════════════════════════════════════════════════

## 6. Simulate Phase — Station Design (the unique simulation)

Equal Groups' three stations teach *grouping*; pie charts need a different physical
intuition — **part-of-a-whole**, not *equal groups* — so while the CPA structure is
mirrored, every mechanic below is purpose-built for this topic and does not reuse the
Equal Groups drag-into-circles mechanic.

### 6.1 Station A — "Sort & Build the Pie" (Concrete)
**Scenario:** *"Help sort Valentina's class survey — watch the pie chart build itself as
you go!"*
- A tray of 12–24 emoji "vote" tokens (e.g. ⚽ 🎨 📚 🎮 🚴, randomised category set each
  round) sits above 3–5 labelled bins.
- Drag (or tap-to-select, tap-bin-to-place as a fallback) each token into its bin.
- **Live pie chart**: an SVG circle beside the tray grows a new coloured sector, animated,
  the instant a bin's count changes — so the student *watches* "more votes → bigger
  slice" happen in real time, rather than being told it.
- Completion triggers only once every token is placed; a "Check" button then confirms;
  correct → mascot celebration + the chart "locks in" with labels/legend fading in.
- 4 rounds, randomised category theme each time from a pool (sports, fruits, pets, ways
  to travel, hobbies, weather, favourite subjects) and randomised counts.

### 6.2 Station B — "Match the Chart" (Pictorial)
**Scenario:** *"Wei's class made a data table. Which pie chart actually matches it?"*
- A small data table (3–5 categories with counts) is shown.
- Four candidate SVG pie charts are shown as tappable cards; only one is proportionally
  correct. Distractors are plausible near-misses (two categories' sizes swapped; one
  slice drawn ~15% too large/small) — never random noise.
- Tap to select → correct card glows green + confetti; wrong → gentle shake + a hint
  ("Look at Reading's number again — which chart gives it the biggest slice?").
- **Round 3 variant (new interaction beyond the reference):** instead of picking a whole
  chart, the student taps *directly on sectors of one interactive pie chart* to answer
  "tap the biggest slice" / "tap the smallest slice" — a natural affordance pie charts
  have that grouped-circle diagrams don't.
- 3 rounds, ramping from 3→5 categories.

### 6.3 Station C — "Read & Answer the Data" (Abstract)
**Scenario:** *"Fatima's class picked favourite drinks. Read the chart and answer!"*
- A fully labelled pie chart (percentages shown) is displayed alongside a sentence-style
  or numeric-entry prompt, e.g.:
  - "___ % of the class chose Mango Juice." (tap the correct % from 3 close options)
  - "How many more students chose Orange Juice than Milk?" (NumberPad entry)
  - "Which drink is the **least** popular? Tap its label."
  - "40 students answered. Mango Juice = 50%. How many chose Mango Juice?" (introduces
    friendly percentage-of-a-total reasoning, Hard band only)
- An optional **"Show me the numbers"** toggle reveals the underlying data table for a
  student who's stuck (mirrors the reference's "Show me the groups" diagram toggle).
- 3 rounds, increasing in band (Easy → Medium → Hard).

All three stations narrate their instruction line via the same ElevenLabs pipeline as
Equal Groups (see §9), and all three draw their categories/numbers from the same
procedural generator used in Play, so a station is never seen with the identical dataset
twice in a row.

═══════════════════════════════════════════════════════════════════════════════

## 7. Play Phase — Question Design & Randomisation

**Hard requirement carried through the whole product:** every question — its numbers,
categories, character name, and (for MCQs) its wrong-answer options — is **generated at
runtime**, not pulled verbatim from a fixed bank. Two students never see the same
question, and the same student never sees the same question twice in one sitting.

### 7.1 Question Archetypes (procedurally generated, not a static 100-item bank)

| # | Archetype | Example (freshly generated each time) |
|---|---|---|
| Q1 | Identify largest/smallest category | "Which was the **most popular** pet in Amara's survey?" |
| Q2 | Read a labelled value/percentage | "What percentage of students chose Basketball?" |
| Q3 | Compare two categories | "How many **more** students chose Cycling than Walking?" |
| Q4 | True/False statement | "True or False: More students chose Tennis than Football." |
| Q5 | Match chart ↔ data table | Visual MCQ, 4 chart options |
| Q6 | Find the total from the parts | "Football: 12, Swimming: 8, Tennis: 5. How many students answered altogether?" |
| Q7 | Real-world word problem | "In Liam's class in Sydney, 15 out of 30 students said they'd been to the beach this month. What percentage is that?" |
| Q8 | Benchmark fraction/percentage sense | "The Art slice takes up **half** the chart. What percentage is that?" |
| Q9 | Rank categories | "Put these three activities in order from most to least popular." |
| Q10 | Missing-category percentage (Hard only) | "Reading = 40%, Gaming = 35%, Art = the rest. What percentage chose Art?" |

### 7.2 Randomisation Rules
- Category theme, character name, country/city setting, numeric values, and (for MCQs)
  distractor values are drawn fresh from parameterised pools every time a question is
  generated — the same architecture as Equal Groups' `questionBank.js`, extended with a
  `countries`/`cities` pool alongside `names`/`objects`.
- A session draws a balanced mix across all 10 archetypes per 10-question world, then
  shuffles the final order (Fisher–Yates) so archetype order also varies.
- MCQ distractors are always plausible (near the correct value/percentage), never wildly
  off, so wrong answers still require real reading, not guessing by elimination.

### 7.3 World Map (10 worlds, one per club member's home setting)

| World | Setting | Band |
|---|---|---|
| 1 | Sarah's Classroom — New York, USA | Easy |
| 2 | Mike's Hockey Rink — Toronto, Canada | Easy |
| 3 | John's Double-Decker Bus — London, UK | Easy → Medium |
| 4 | Priya's Diwali Market — Mumbai, India | Medium |
| 5 | Wei's Great Wall Trail — Beijing, China | Medium |
| 6 | Fatima's Desert Camp — Dubai, UAE | Medium |
| 7 | Kwame's Beachside School — Accra, Ghana | Medium → Hard |
| 8 | Valentina's Tango Plaza — Buenos Aires, Argentina | Hard |
| 9 | Elena's Flamenco Fiesta — Madrid, Spain | Hard |
| 10 | Yuki & Liam's World Championship Globe — Tokyo + Sydney (mixed review, all archetypes) | Hard |

Unlock gate, star rating, and scoring intentionally **reuse Equal Groups' exact formulas**
for cross-product consistency (see §8) — a world unlocks the next once ≥5/10 correct.

═══════════════════════════════════════════════════════════════════════════════

## 8. Gamification Design

| Mechanic | Rule (identical formula to Equal Groups, for product-line consistency) |
|---|---|
| XP per question | 10 pts (correct, 1st try) / 7 pts (correct, no hint, 2nd–3rd try) / 5 pts (correct with hint used) + 5 streak bonus at streak ≥ 5 |
| Star rating per world | ★★★ ≥ 90% · ★★ ≥ 70% · ★ ≥ 50% (also the unlock gate) · 0★ below 50% |
| Streak | Fire counter 🔥, resets to 0 on a wrong answer |
| Hints | Hint 1 after 1 wrong attempt, Hint 2 + worked example after 2, full explanation (narrated) after 3 |

### 8.1 Badges (8 total)

| Badge | Unlock condition |
|---|---|
| 🏅 Data Explorer | Complete Wonder + Story |
| 🥈 Chart Builder | Complete all 3 Simulate stations |
| 🥇 Pie Chart Pro | Score 80%+ overall in Play |
| 💎 Perfect Slice | 10/10 in any single world |
| 🔥 Streak Star | Reach a 10-answer correct streak |
| 🌍 Globe Trotter | Complete all 6 phases |
| 🎯 Sharp Eye | Perfect score on Station B (no wrong taps) |
| 🧮 Fraction Finder | Answer 5 benchmark fraction/percentage questions (Q8) correctly |

### 8.2 Mascot
Reuses the "LearnFlow" mascot and mood states (idle / happy / thinking / celebrating /
encouraging) from the reference, so the character stays familiar as a student moves up
from Grade 1 to Grade 5 content.

═══════════════════════════════════════════════════════════════════════════════

## 9. Audio & Narration

> **Open item — please confirm:** no reference audio file was found attached to this
> conversation, and `intelliasg.com/courses/grade-5-math` could not be reached from this
> environment (see §15). The specification below therefore **reuses the exact ElevenLabs
> pipeline documented in the Equal Groups TRD** (same provider, same model, same voice)
> for pipeline consistency. If you have a specific narrator reference clip, share it and
> this section can be tuned precisely to match it.

- **Provider:** ElevenLabs exclusively — no Web Speech API fallback, matching the
  reference.
- **Voice:** Alice (`Xb7hH8MSUJpSbSDYk0k2`), model `eleven_multilingual_v2` — kept
  identical to Equal Groups for brand-voice continuity across the Intellia SG product
  line, with **delivery tuned for an older audience**: slightly faster pace, less
  "toddler-gentle" phrasing, more "expedition-guide/detective" energy in the `instruction`
  and `encouragement` style presets (see TRD §8 for exact settings).
- Every on-screen narrated string is scripted, pre-generated to a static `.mp3`, and
  played with zero perceived latency; only fully dynamic (procedurally generated) question
  text falls back to live API generation with a short loading affordance.
- Full mute toggle persists across the session; muting never blocks progress.

═══════════════════════════════════════════════════════════════════════════════

## 10. UX & Visual Design Requirements

**This section is a spec of what already exists in the reference, not a new proposal —**
the instruction was to strictly resonate with it, so these tokens are taken directly from
`equal-tau.vercel.app`'s shipped CSS, to be reused as-is (see TRD §11 for the full token
sheet):

- **Look:** dark cosmic/space gradient background (deep navy → purple → indigo),
  glassmorphic cards (blurred, translucent, soft border), rounded-everything (8/16/24/32px
  radius scale + full-pill buttons).
- **Type:** display face **Fredoka** (headings, buttons, big numbers), body face
  **Nunito** (paragraphs, labels) — both via Google Fonts, weights 400–800.
- **Colour semantics:** gold (`#ffc107`) = reward/primary/active state, green (`#4caf50`)
  = correct/completed, red/coral (`#ef5350` / `#ff7043`) = incorrect, purple/indigo
  family = ambient/background, white at varying opacity = text hierarchy.
- **Motion:** `bounceIn` on correct, `shake` on incorrect, `floatUp` for XP popups,
  `celebrate` (wobble+scale) for the mascot, staggered pop-ins for sequential elements —
  same keyframe set, reused verbatim (TRD §11).
- **New, topic-specific visual element (the one deliberate addition):** an animated
  **sector-sweep draw-in** for every pie chart render — sectors sweep clockwise from 12
  o'clock like a clock hand tracing out each slice in turn, pausing briefly on the
  largest slice with a soft gold glow. This is the pie-chart equivalent of the reference's
  `dotCountUp`/`groupCirclePop` diagram animations, purpose-built for this topic rather
  than reused.
- **Layout targets:** iPad (768px) primary, desktop (1280px+) secondary, phone (375px,
  stacked) tertiary — identical breakpoints to the reference.

═══════════════════════════════════════════════════════════════════════════════

## 11. Content Requirements

### 11.1 Cast — "The World Data Explorers Club"

A deliberately global, roughly gender-balanced cast (the brief asked for globally familiar
names like John, Mike, and Sarah alongside genuine international representation):

| Name | Home city/country |
|---|---|
| Sarah | New York, USA |
| Mike | Toronto, Canada |
| John | London, UK |
| Priya | Mumbai, India |
| Wei | Beijing, China |
| Fatima | Dubai, UAE |
| Kwame | Accra, Ghana |
| Valentina | Buenos Aires, Argentina |
| Elena | Madrid, Spain |
| Yuki | Tokyo, Japan |
| Amara | Lagos, Nigeria |
| Liam | Sydney, Australia |

### 11.2 Word Problem Style
Word problems follow a consistent shape — **[Character], [City] — [simple survey
context] — [question]** — so narration and reading stay predictable for a Grade 5 reader,
matching the reference's "Targeting Maths"-style phrasing convention.

### 11.3 Data Themes (rotated across stations/questions)
favourite sport · favourite fruit/snack · pet ownership · way of getting to school ·
weekend hobby · favourite school subject · favourite drink · weather this week ·
festival/holiday food — all chosen to be culturally neutral and globally recognisable.

═══════════════════════════════════════════════════════════════════════════════

## 12. Accessibility & Inclusion

Pie charts specifically rely on colour to separate categories, so beyond the reference's
existing baseline (44×44px tap targets, WCAG AA contrast, keyboard nav, drag-and-drop
always has a tap fallback), this lesson adds:

- **Never colour-only:** every sector carries a direct text label and/or a distinct fill
  pattern (dots/stripes/solid) in addition to hue, so the chart remains readable for
  colour-blind students and in greyscale printouts.
- A colour-blind-safe categorical palette (verified against deuteranopia/protanopia/
  tritanopia simulation) replaces arbitrary hues for chart sectors specifically.
- Read-aloud covers chart data too: on request, narration reads out "category — value"
  pairs in descending order, not just instruction text.

═══════════════════════════════════════════════════════════════════════════════

## 13. Success Criteria

| Area | Criterion |
|---|---|
| Curriculum | All LO1–LO7 covered across Story + Simulate + Play |
| Randomisation | No two sessions (same or different student) produce an identical question set |
| Simulations | All 3 stations complete end-to-end, touch + mouse, on iPad |
| Gamification | XP, stars, and all 8 badges unlock at exactly their documented conditions |
| World map | 10-world unlock-gate logic correct |
| Audio | Every phase narrates with zero silent gaps; app never crashes with audio disabled |
| Visual | Design tokens (colour/type/radius/motion) match the reference 1:1 |
| Performance/A11y | Lighthouse Performance ≥ 90, Accessibility ≥ 90 |

═══════════════════════════════════════════════════════════════════════════════

## 14. Out of Scope

- Constructing a pie chart from raw data (protractor/degree calculation) — a later,
  harder lesson.
- Non-benchmark percentage arithmetic (e.g. converting 17% to degrees).
- Any other chart type (bar, line, pictograph) — separate lessons in the Statistics unit.
- User accounts, teacher dashboards, or cross-device sync (session persists locally only,
  24-hour resume window, matching the reference).
- Multiplayer/live classroom competition modes.

═══════════════════════════════════════════════════════════════════════════════

## 15. Assumptions, Open Items & Dependencies

Flagged transparently rather than silently guessed:

1. **`intelliasg.com/courses/grade-5-math` was not reachable** from this environment (no
   search index or direct fetch access). Curriculum alignment in §4 is therefore built
   from public global syllabus research rather than the live course page's own scope
   document — please share the page content directly if it should override anything here.
2. **No reference audio file was attached** to this conversation. §9 specifies the same
   ElevenLabs pipeline/voice as Equal Groups as the closest verifiable match; swap in an
   actual reference clip for a tighter match if one exists.
3. **Lesson numbering ("9.1") and the section title ("Data Analysis & Statistics") are
   placeholders** — confirm against Intellia SG's actual Grade 5 scope-and-sequence.
4. Dependency: this module assumes the same WordPress/LearnPress embedding pipeline
   documented for Equal Groups is still current (see TRD §15).

═══════════════════════════════════════════════════════════════════════════════

Document Version:    1.0 | July 2026
Product:             Intellia SG — Grade 5 Math, Lesson 9.1
Lesson Title:        Pie Charts — Basic Interpretation
Curriculum:          Global Grade 5 / Primary 5 Mathematics — Statistics & Data Analysis
Reference UI:        https://equal-tau.vercel.app/
Reference Repo:      https://github.com/dsamyak/equal
Course Page (target):https://intelliasg.com/courses/grade-5-math/
Lesson URL (target): https://intelliasg.com/courses/grade-5-math/lessons/pie-charts-basic-interpretation/
Prepared for:        Intellia SG Curriculum & Engineering Team
Companion Document:  pie_charts_basic_interpretation_trd.md
