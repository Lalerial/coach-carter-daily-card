# Coach Carter Daily Card Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-file mobile HTML app for daily training/nutrition logging with persistent local history and an anime manga + FIFA-like player card interface.

**Architecture:** Create `index.html` as a self-contained document with HTML, CSS, and JavaScript. The app stores one versioned JSON object in `localStorage`, renders four tabs from that state, and uses pure calculation functions for ratings, streaks, summaries, export, and import validation.

**Tech Stack:** Vanilla HTML, CSS, and JavaScript; browser `localStorage`; browser `FileReader`; clipboard API with textarea fallback; no build step and no third-party runtime dependencies.

## Global Constraints

- The deliverable is one `index.html` file in the project root.
- It must work without a build step or server.
- It should be usable from a phone browser and suitable for adding to the home screen.
- The interface language is English.
- The visual identity is anime manga sports energy mixed with a FIFA-like player card system.
- Data is stored in `localStorage` under a versioned app key.
- The app includes JSON export and import so the user can back up or move history to another phone.
- The app should tolerate missing or older fields so future edits do not break existing logs.
- Large tap targets, visible focus styles, reduced-motion support, and narrow-screen text fitting are required.

---

### Task 1: App Shell, Data Model, And Storage

**Files:**
- Create: `index.html`

**Interfaces:**
- Produces: `APP_KEY: string`, `defaultState(): AppState`, `loadState(): AppState`, `saveState(state: AppState): void`, `normalizeState(raw: unknown): AppState`, `todayKey(): string`, `selectedDate: string`.
- Produces DOM IDs used by later tasks: `app`, `statusLine`, `tabToday`, `tabHistory`, `tabProgress`, `tabPlan`, `navToday`, `navHistory`, `navProgress`, `navPlan`.

- [ ] **Step 1: Create the HTML document shell**

Create `index.html` with:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#0d0f16">
  <title>Coach Carter Daily Card</title>
  <style>
    /* Task 2 fills the full CSS. Keep this document self-contained. */
  </style>
</head>
<body>
  <main id="app">
    <section class="tab on" id="tabToday"></section>
    <section class="tab" id="tabHistory"></section>
    <section class="tab" id="tabProgress"></section>
    <section class="tab" id="tabPlan"></section>
  </main>
  <div id="statusLine" role="status" aria-live="polite"></div>
  <nav class="bottom-nav" aria-label="Main navigation">
    <button id="navToday" class="on" data-tab="Today" type="button">Today</button>
    <button id="navHistory" data-tab="History" type="button">History</button>
    <button id="navProgress" data-tab="Progress" type="button">Progress</button>
    <button id="navPlan" data-tab="Plan" type="button">Plan</button>
  </nav>
  <script>
  const APP_KEY = "coach-carter-daily-card:v1";
  const pad = value => String(value).padStart(2, "0");
  const todayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  let selectedDate = todayKey();
  function defaultState() {
    return { version: 1, profile: { name: "ATHLETE", lastExport: "" }, days: {}, weighIns: {} };
  }
  function normalizeState(raw) {
    const base = defaultState();
    if (!raw || typeof raw !== "object") return base;
    return {
      version: 1,
      profile: { ...base.profile, ...(raw.profile && typeof raw.profile === "object" ? raw.profile : {}) },
      days: raw.days && typeof raw.days === "object" ? raw.days : {},
      weighIns: raw.weighIns && typeof raw.weighIns === "object" ? raw.weighIns : {}
    };
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(APP_KEY);
      return raw ? normalizeState(JSON.parse(raw)) : defaultState();
    } catch (error) {
      return defaultState();
    }
  }
  function saveState(nextState) {
    localStorage.setItem(APP_KEY, JSON.stringify(normalizeState(nextState)));
  }
  let state = loadState();
  </script>
</body>
</html>
```

- [ ] **Step 2: Run a shell smoke check**

Run: `test -f index.html && grep -q "coach-carter-daily-card:v1" index.html`

Expected: exit code `0`.

- [ ] **Step 3: Commit**

```bash
git add index.html
git commit -m "feat: add Coach Carter app shell"
```

### Task 2: Manga/FIFA Visual System And Static Layout

**Files:**
- Modify: `index.html`

**Interfaces:**
- Consumes: DOM IDs from Task 1.
- Produces CSS classes: `hero`, `battle-card`, `coach-panel`, `manga-panel`, `field`, `quick-grid`, `chip-row`, `history-list`, `progress-grid`, `bottom-nav`, `safe-actions`.

- [ ] **Step 1: Replace the placeholder CSS with full tokens and responsive styles**

Implement CSS variables for:

```css
:root {
  --ink: #0d0f16;
  --ink-2: #171a24;
  --paper: #f7f2e8;
  --card-gold: #e2aa38;
  --card-deep: #8a561a;
  --accent: #f1603d;
  --success: #19a974;
  --warn: #e05249;
  --muted: #8d95a3;
}
```

Include:

- Off-white manga paper body background with ink texture via CSS gradients.
- Dark app header and bottom nav.
- Gold `battle-card` with ink border, diagonal shine, speed-line texture, and stable dimensions.
- Coach panel with white manga speech-panel styling and red-orange offset shadow.
- Mobile-first form controls with `min-height: 44px`.
- `@media (prefers-reduced-motion: reduce)` disabling decorative animation.
- `padding-bottom` on `body` so the bottom nav never covers form actions.

- [ ] **Step 2: Add static render containers**

Create static placeholders inside each tab:

```html
<section class="tab on" id="tabToday">
  <header class="hero" id="todayHero"></header>
  <div id="todayFormHost"></div>
</section>
<section class="tab" id="tabHistory">
  <header class="screen-head"><h1>History</h1><p>Your saved training days.</p></header>
  <div id="historyHost"></div>
</section>
<section class="tab" id="tabProgress">
  <header class="screen-head"><h1>Progress</h1><p>Form, streaks, and trends.</p></header>
  <div id="progressHost"></div>
</section>
<section class="tab" id="tabPlan">
  <header class="screen-head"><h1>Plan</h1><p>The non-negotiables and your data tools.</p></header>
  <div id="planHost"></div>
</section>
```

- [ ] **Step 3: Verify static layout loads**

Run: `python3 -m http.server 8787`

Open `http://localhost:8787/index.html`.

Expected: four bottom-nav buttons are visible; empty tab containers do not overlap the nav.

- [ ] **Step 4: Commit**

```bash
git add index.html
git commit -m "feat: add manga card visual system"
```

### Task 3: Rating Engine, Coach Verdicts, And Today Form

**Files:**
- Modify: `index.html`

**Interfaces:**
- Consumes: `state`, `selectedDate`, `saveState`.
- Produces: `computeAttributes(days: DayLog[]): AttributeResult`, `scoreDay(day: DayLog): number`, `coachVerdict(day: DayLog): { headline: string, lines: string[] }`, `renderToday(): void`, `readTodayForm(): DayLog`, `saveToday(): void`.

- [ ] **Step 1: Implement pure scoring functions**

Add:

```js
const TARGETS = { protein: 185, proteinHit: 170, water: 3, steps: 9000, walks: 2, sleep: 7.5 };
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const num = value => Number.isFinite(Number(value)) ? Number(value) : 0;
function proteinScore(day) {
  return clamp(num(day.proteinG) / TARGETS.protein, 0, 1);
}
function scoreDay(day) {
  const fuel = proteinScore(day) * 35 + clamp(num(day.waterL) / TARGETS.water, 0, 1) * 15 + (day.snackBar === "yes" ? 15 : day.snackBar === "no" ? 0 : 7);
  const engine = clamp(num(day.steps) / TARGETS.steps, 0, 1) * 20 + clamp(num(day.walks) / TARGETS.walks, 0, 1) * 10;
  const recovery = clamp((num(day.sleepH) - 5) / 2.5, 0, 1) * 10 - Math.min(num(day.drinks) * 3, 12);
  return clamp(Math.round(40 + fuel + engine + recovery), 40, 99);
}
function recentDays(limit = 7) {
  return Object.values(state.days).sort((a, b) => a.date < b.date ? 1 : -1).slice(0, limit);
}
function computeAttributes(days) {
  const list = days.length ? days : [];
  const avg = fn => list.length ? list.reduce((sum, day) => sum + fn(day), 0) / list.length : 0.5;
  const fuel = Math.round(40 + avg(day => proteinScore(day) * 0.55 + clamp(num(day.waterL) / TARGETS.water, 0, 1) * 0.25 + (day.snackBar === "yes" ? 0.2 : day.snackBar === "no" ? 0 : 0.1)) * 59);
  const engine = Math.round(40 + avg(day => clamp(num(day.steps) / TARGETS.steps, 0, 1) * 0.7 + clamp(num(day.walks) / TARGETS.walks, 0, 1) * 0.3) * 59);
  const power = Math.round(40 + clamp(list.filter(day => ["A", "B"].includes(day.training)).length / 2, 0, 1) * 59);
  const recov = Math.round(40 + avg(day => clamp(1 - Math.min(num(day.drinks), 4) * 0.14, 0, 1)) * 59);
  const sleep = Math.round(40 + avg(day => clamp((num(day.sleepH) - 5) / 2.5, 0, 1)) * 59);
  const disc = Math.round((fuel + engine + recov + sleep) / 4);
  const ovr = Math.round(fuel * 0.25 + engine * 0.2 + power * 0.17 + recov * 0.14 + sleep * 0.12 + disc * 0.12);
  return { ovr, attrs: { FUEL: fuel, ENGINE: engine, POWER: power, RECOV: recov, SLEEP: sleep, DISC: disc }, count: list.length };
}
```

- [ ] **Step 2: Implement coach verdicts**

Add deterministic feedback based on the saved day:

```js
function coachVerdict(day) {
  if (!day) return { headline: "Log today. The card updates when you do.", lines: ["Start with the basics: protein, steps, water, sleep."] };
  const lines = [];
  if (day.snackBar === "no") lines.push("Snack bar got a point. Fix the setup before 11 tomorrow.");
  if (num(day.proteinG) >= TARGETS.proteinHit) lines.push("Protein protected. That is muscle insurance.");
  else if (num(day.proteinG) > 0) lines.push(`${num(day.proteinG)} g protein. One more clean serving gets you closer.`);
  if (num(day.steps) >= 8000) lines.push("Engine work logged. Quiet steps count.");
  if (num(day.waterL) < 2 && num(day.waterL) > 0) lines.push("Water is low. Push toward 3 L.");
  if (num(day.drinks) >= 3) lines.push("Three-plus drinks leaks into tomorrow. Cap it earlier.");
  const score = scoreDay(day);
  const headline = score >= 82 ? "Clean battle. Stack another day." : score >= 70 ? "Solid day. Tighten one thing tomorrow." : "Loose day. Pull the simple levers.";
  return { headline, lines: lines.length ? lines.slice(0, 3) : ["Nothing dramatic. Repeat the boring wins."] };
}
```

- [ ] **Step 3: Build and save the Today form**

Render inputs for date, profile name, steps, protein, water, snack-bar segmented control, walks, sleep, drinks, training, weight, and notes. `saveToday()` should normalize numbers, save `state.days[selectedDate]`, optionally save `state.weighIns[selectedDate]`, persist state, update the status line, and re-render all tabs.

- [ ] **Step 4: Verify save behavior manually**

Open the app, enter:

- Steps: `8200`
- Protein: `171`
- Water: `3`
- Snack bar: `yes`
- Walks: `2`
- Sleep: `7.5`
- Drinks: `0`
- Training: `A`

Click `Save Today`.

Expected: The top card rating changes, the coach panel shows a positive verdict, and reload keeps the values.

- [ ] **Step 5: Commit**

```bash
git add index.html
git commit -m "feat: add daily logging and ratings"
```

### Task 4: History, Progress, And Date Editing

**Files:**
- Modify: `index.html`

**Interfaces:**
- Consumes: `state.days`, `state.weighIns`, `renderToday`.
- Produces: `renderHistory(): void`, `renderProgress(): void`, `loadDate(date: string): void`, `deleteDay(date: string): void`.

- [ ] **Step 1: Implement History**

`renderHistory()` sorts `state.days` by date descending and renders cards showing date, score, steps, protein, water, and training. Each card includes `Edit` and `Delete` buttons. `Edit` sets `selectedDate` and switches to Today. `Delete` asks `confirm("Delete this day?")`, removes the entry, persists, and re-renders.

- [ ] **Step 2: Implement Progress**

`renderProgress()` renders:

- Latest global rating and logged day count.
- Streaks for snack-bar clean, protein hit, and total logged days.
- Last 14 days steps bars.
- Weight trend summary if at least two weigh-ins exist.

- [ ] **Step 3: Verify date editing**

Save today's log. Change the date field to yesterday, save different steps, then open History.

Expected: two entries are present. Tap yesterday's `Edit`, change steps, save, return to History.

Expected: yesterday is updated, not duplicated.

- [ ] **Step 4: Commit**

```bash
git add index.html
git commit -m "feat: add history and progress views"
```

### Task 5: Plan Screen, Export, Import, Clear Data, And Install Guidance

**Files:**
- Modify: `index.html`

**Interfaces:**
- Consumes: `state`, `saveState`, `normalizeState`.
- Produces: `renderPlan(): void`, `exportData(): Promise<void>`, `importData(file: File): Promise<void>`, `clearData(): void`.

- [ ] **Step 1: Implement Plan content**

Render non-negotiables, daily targets, strength sessions, a privacy note, and home-screen install guidance for phone use.

- [ ] **Step 2: Implement export**

`exportData()` serializes `state` with `JSON.stringify(state, null, 2)`, copies it to clipboard if possible, updates `state.profile.lastExport` to today's date, persists, and shows a selectable textarea fallback if clipboard copy fails.

- [ ] **Step 3: Implement import**

Use `<input type="file" accept="application/json">`. Read the file as text, parse JSON, require an object with `days`, then replace `state` with `normalizeState(parsed)`, persist, and re-render. Show `Import failed. Choose a valid Coach Carter JSON export.` on invalid input.

- [ ] **Step 4: Implement clear data**

`clearData()` requires `confirm("Clear all Coach Carter data from this browser?")`, then resets state to `defaultState()`, persists, and re-renders.

- [ ] **Step 5: Verify data tools**

Export data, confirm clipboard or textarea contains valid JSON. Import that JSON and confirm History restores. Clear data and confirm History becomes empty.

- [ ] **Step 6: Commit**

```bash
git add index.html
git commit -m "feat: add data tools and plan screen"
```

### Task 6: Final Verification And Polish

**Files:**
- Modify: `index.html` if verification finds issues.

**Interfaces:**
- Consumes all previous tasks.
- Produces final verified app.

- [ ] **Step 1: Run static checks**

Run:

```bash
test -f index.html
grep -q "localStorage" index.html
grep -q "Export JSON" index.html
grep -q "Import JSON" index.html
grep -q "History" index.html
```

Expected: all commands exit `0`.

- [ ] **Step 2: Run browser smoke checks**

Open `index.html` locally. Verify:

- First screen renders without blank areas.
- Bottom nav switches all four tabs.
- Save Today persists after reload.
- History edit loads the selected date.
- Export produces valid JSON.
- Import validates and restores JSON.
- Clear data requires confirmation.

- [ ] **Step 3: Check mobile layout**

Use a narrow viewport around `390x844`.

Expected: player card, coach panel, form controls, and bottom nav fit without text overlap. The Save button is not covered by the nav.

- [ ] **Step 4: Commit polish fixes if any**

```bash
git add index.html
git commit -m "fix: polish mobile daily card layout"
```

