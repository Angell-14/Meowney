# Tally (yarn) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Tally, an offline personal finance app for one iPhone user. It shows a
daily and weekly "left to spend" from salary to salary, in the yarn design with Patchy
the cat. It is installable from Safari as a home-screen web app, and first goes out as a
private test link.

**Architecture:**
- **Stack:** a static single-page app built with Vite, Preact and TypeScript.
- **Data:** stored in IndexedDB on the device.
- **Budget engine:** every figure on screen comes from one pure engine
  (`src/budget/engine.ts`), recomputed from the stored entries on each change. Periods
  are derived, never stored.
- **Artwork:** Patchy, the icons and the coins ship as one inline SVG sprite exported
  from the design tools. Yarn balls, the scarf, the basket, the spools, the tree and the
  clothesline are Preact components drawn from parameters.
- **Two build outputs:** a PWA (for GitHub Pages, later) and a single-file preview (for
  the private test link now).

**Tech Stack:** Vite 6, Preact 10 + @preact/signals, TypeScript (strict), idb
(IndexedDB wrapper), Vitest + @testing-library/preact + fake-indexeddb + jsdom,
vite-plugin-pwa (build time only), vite-plugin-singlefile (preview build only).

**Spec:** `docs/superpowers/specs/2026-12-14-finance-app-design.md`. Visual reference:
`design/mockups-v15.html` (all screens) and `design/mockups-v14-home.html` (Home).
Open both in a browser before any UI task.

## Global Constraints

- **Currency:** INR only. Money is stored as integer **paise**. Display uses
  `Intl.NumberFormat('en-IN', {style:'currency', currency:'INR'})`, giving `₹1,24,500.00`.
  Home drops `.00` on whole amounts.
- **Dates:** local calendar dates as `YYYY-MM-DD` strings. Weeks run Monday to Sunday.
  Never use UTC date math for day keys.
- **Planned period end:** the 5th of the month after the salary date, inclusive.
- **Status thresholds:** used < 85% → `ok`; 85–100% → `careful`; > 100% → `over`. Status
  always comes with a word, never colour alone.
- **Background:** plain white `#FFFFFF`. Brand blue `#3B7BFF` (dark `#2558D6`, light
  `#8DB4FF`). Text `#152B52` / `#5B6E8E` / `#9AA8BF`. Kraft `#EAD3AE` / `#D9BC8E`.
  Handwriting ink `#3A2E2A`.
- **Fonts:** self-hosted woff2 from `design/fonts/`:
  - Fredoka for headings and numbers, Nunito for body text, Caveat for handwritten tags.
  - Font stacks are `Fredoka, Nunito, system-ui` so `₹` falls back to Nunito.
  - Ship the latin and latin-ext files.
- **Network:** no runtime requests except the app's own origin. A CSP meta allows
  `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'`.
- **iPhone:** respect `env(safe-area-inset-*)`; tap targets ≥ 44pt; honour
  `prefers-reduced-motion`.
- **Copy:** short, friendly, kind. Overspending is never scolded: "It's ok, tomorrow
  adjusts".
- **Storage:** IndexedDB database name `tally-v1`. Call `navigator.storage.persist()` on
  first run.
- **Repository:** nothing personal in the repo or the sample data.

## Review Focus

1. **Salary later than the 5th.** `daysLeft` is held at 1; Home shows "Salary late? Your
   budget is stretched to today." Nothing divides by zero or goes negative. Test in
   Task 3.
2. **Overspending a day or the whole period.** Left today goes negative and shows as
   "₹120 over today". The yarn ball draws at its minimum size, never a negative radius.
   The next day's allowance can drop to ₹0 but is never shown as a negative allowance.
   Tests in Tasks 3 and 6.
3. **Back-dated edits, deletes and moved salary entries.** Every figure, including the
   previous period's leftover and carry, recomputes, because nothing about a period is
   frozen. Test in Task 3.
4. **App left open across midnight, or reopened days later.** The day key refreshes on
   `visibilitychange` and focus, and recurring catch-up runs again. Tests in Tasks 4
   and 5.
5. **Restoring a bad or foreign backup file.** It is rejected with a message, and
   existing data stays untouched. Restore replaces data only after full validation.
   Test in Task 11.

---

## File Structure

```
index.html                     CSP meta, viewport-fit=cover, sprite injection point
vite.config.ts                 two modes: default (PWA) and `preview` (single file, no SW)
public/icons/                  app icons (generated in Task 12)
src/main.tsx                   bootstraps db → store → <App/>
src/app/App.tsx                shell: route switch, Dock, sheets layer, toasts
src/app/router.ts              hash router: #/home #/activity #/plan #/settings #/budgets #/onboarding #/payday
src/app/store.ts               signals: data, today, derived summary; actions
src/styles/tokens.css          colours, fonts (@font-face), spacing, safe areas
src/styles/app.css             shared components (dock, sheet, keypad, chips, rows)
src/money.ts                   paise helpers, formatINR, parseKeypad
src/dates.ts                   day keys and calendar maths
src/db/schema.ts               types: Entry, Category, Recurring, PeriodChoice, Settings
src/db/db.ts                   idb open/upgrade, CRUD, seed defaults
src/db/backup.ts               export/validate/import JSON
src/budget/engine.ts           pure budget maths (periods, allowance, week, categories, streak, mood)
src/budget/recurring.ts        pure: due occurrences for catch-up
src/art/sprite.svg             exported Patchy + icons + coins symbols
src/art/Yarn.tsx               yarn ball (port of design/tools/yarn.py)
src/art/Patchy.tsx             <Patchy mood="happy|worried|sad|party|peek|paws|face"/>
src/art/Scarf.tsx Basket.tsx Spools.tsx Tree.tsx Clothesline.tsx KraftTag.tsx
src/screens/Home.tsx Activity.tsx Plan.tsx Settings.tsx Budgets.tsx Onboarding.tsx Payday.tsx
src/sheets/EntrySheet.tsx RecurringSheet.tsx AmountSheet.tsx Keypad.tsx
tests/…                        mirrors src/
design/tools/export_sprite.py  writes src/art/sprite.svg from the design generators
```

---

### Task 1: Project scaffold, tokens, fonts and the art sprite

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`,
  `src/main.tsx`, `src/app/App.tsx`, `src/styles/tokens.css`, `src/styles/app.css`,
  `design/tools/export_sprite.py`, `src/art/sprite.svg`, `src/vite-env.d.ts`,
  `.gitignore`, `tests/smoke.test.tsx`, `vitest.config.ts`
- Copy: `design/fonts/*.woff2` → `src/assets/fonts/`

**Interfaces:**
- Produces: `npm run dev`, `npm test`, `npm run build`, `npm run build:preview`; the
  global CSS classes and tokens named in Global Constraints. Every symbol id from the
  sprite (`cat-happy`, `cat-worried`, `cat-sad`, `cat-party`, `cat-face`, `cat-peek`,
  `cat-paws`, `ic-<name>` for every key in `design/tools/icons.py`, `coin-ok`,
  `coin-bad`, `coin-now`, `coin-fut`) is available to `<use href="#…">`.

- [ ] **Step 1:** Initialise npm. Add runtime deps `preact @preact/signals idb`. Add dev
  deps `vite @preact/preset-vite typescript vitest jsdom @testing-library/preact fake-indexeddb vite-plugin-pwa vite-plugin-singlefile`.
  Scripts: `dev`, `test` (`vitest run`), `build` (`vite build`), `build:preview`
  (`vite build --mode preview`).
- [ ] **Step 2:** Write `design/tools/export_sprite.py`. It imports
  `patchy2.py`/`icons.py`, reuses the coin symbols from `design/mockups-v15.html` (the
  `<!-- coins -->` block, with the ₹ glyph), and writes one
  `<svg xmlns=… style="display:none"><defs>…</defs></svg>` to `src/art/sprite.svg`.
  Run it.
- [ ] **Step 3:** `index.html`:
  - `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`
  - the CSP meta from Global Constraints
  - `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style=default`
  - a `#sprite` div
  `main.tsx` imports `sprite.svg?raw` and injects it before rendering.
- [ ] **Step 4:** `tokens.css`:
  - `@font-face` rules for every copied woff2, latin and latin-ext with their
    `unicode-range` from `design/fonts/fonts.css`
  - the CSS variables listed in the v14/v15 mockup `<style>` (`--ink`, `--ink-2`,
    `--ink-3`, `--line`, `--blue*`, `--head`, `--body`)
  - `body{background:#fff}`
  Move the shared component styles (`.dock .tabs .tab .fab .sheet .grab .keys .key .btn .chipb .search .filters .lrow .lic .lt .ls .la .sec8 .h8 .streak`)
  from the mockup CSS into `app.css`.
- [ ] **Step 5:** Write the failing test `tests/smoke.test.tsx`:
  `render(<App/>)`, then assert a nav element with 4 tabs labelled
  Home/Activity/Plan/Settings and a button labelled "Add". Run `npm test`; it fails.
- [ ] **Step 6:** Write a minimal `App` with the dock (`aria-label` on the + button is
  "Add"). Run `npm test`; it passes. Run `npm run build`; it succeeds.
- [ ] **Step 7:** Commit: `git commit -m "Scaffold Vite+Preact app, tokens, fonts, art sprite"`.

---

### Task 2: Money and date helpers

**Files:** Create `src/money.ts`, `src/dates.ts`. Test `tests/money.test.ts`,
`tests/dates.test.ts`.

**Interfaces — Produces:**
- `type Paise = number`
- `formatINR(p: Paise, opts?: {wholeNoDecimals?: boolean; sign?: boolean}): string`
- `parseKeypad(current: string, key: '0'…'9'|'.'|'back'): string`, which keeps at most
  2 decimals, at most 9 integer digits, and no leading zeros except "0."
- `keypadToPaise(s: string): Paise`
- `type DayKey = string`
- `todayKey(now?: Date): DayKey`
- `addDays(d: DayKey, n: number): DayKey`
- `diffDays(a: DayKey, b: DayKey): number` (b − a)
- `mondayOf(d: DayKey): DayKey`
- `plannedEndFor(salaryDate: DayKey): DayKey` (the 5th of the following month)
- `dayOfMonthClamped(year: number, month: number, day: number): DayKey`
- `weekdayShort(d: DayKey): 'Mon'…'Sun'`
- `greeting(now: Date): 'Good morning'|'Good afternoon'|'Good evening'` (morning before
  12:00, afternoon before 17:00)

- [ ] **Step 1:** Write failing tests:
  - `formatINR(12450000) === '₹1,24,500.00'`
  - `formatINR(61000,{wholeNoDecimals:true}) === '₹610'`
  - `formatINR(-12000,{sign:true}) === '−₹120.00'`
  - `parseKeypad('12.3','4') === '12.34'`
  - `parseKeypad('12.34','5') === '12.34'`
  - `parseKeypad('0','5') === '5'`
  - `parseKeypad('','.') === '0.'`
  - `keypadToPaise('120') === 12000`
  - `plannedEndFor('2026-12-02') === '2027-01-05'`
  - `plannedEndFor('2027-01-31') === '2027-02-05'`
  - `mondayOf('2026-12-17') === '2026-12-14'`
  - `diffDays('2026-12-02','2027-01-05') === 34`
  - `dayOfMonthClamped(2027,2,31) === '2027-02-28'`
  - `todayKey(new Date(2026,11,17,23,59)) === '2026-12-17'` (local, not UTC)
- [ ] **Step 2:** Run `npx vitest run tests/money.test.ts tests/dates.test.ts`. They fail.
- [ ] **Step 3:** Implement. Use `Date` only through local getters (`getFullYear/Month/Date`).
- [ ] **Step 4:** Run the tests. They pass.
- [ ] **Step 5:** Commit: `git commit -m "Add INR money and local date helpers"`.

---

### Task 3: Budget engine (pure)

**Files:** Create `src/db/schema.ts`, `src/budget/engine.ts`. Test
`tests/budget/engine.test.ts`.

**Interfaces:**
- Consumes: Task 2 helpers.
- Produces, types in `schema.ts`:
  - `Entry {id; type:'expense'|'income'; amount:Paise; categoryId; note; date:DayKey; isFixed:boolean; isSalary:boolean; recurringId?:string; createdAt:number; updatedAt:number}`
  - `Category {id; name; icon:string; color:YarnColor; monthlyBudget:Paise|null; order:number; archived:boolean}`
  - `YarnColor = 'groceries'|'eating'|'transport'|'shopping'|'fun'|'health'|'coffee'|'gifts'|'home'|'grey'`
  - `Recurring {id; type; amount; categoryId; note; dayOfMonth:number; isFixed:boolean; active:boolean; startDate:DayKey; skippedDates:DayKey[]}`
  - `PeriodChoice {salaryEntryId; leftoverChoice:'save'|'carry'}`
  - `Settings {savingsPerPeriod:Paise; leftoverDefault:'save'|'carry'; lastBackupAt:number|null; onboardingDone:boolean; partyShownFor:string|null; firstUseDate:DayKey|null}`
- Produces, in `engine.ts`:
  - `type EngineInput = {entries; recurring; categories; choices; settings}`
  - `derivePeriods(entries): Period[]`, where
    `Period {salary:Entry; start:DayKey; plannedEnd:DayKey; closedOn:DayKey|null}`
    (closedOn = the day before the next salary)
  - `summarize(input: EngineInput, today: DayKey): Summary | null` (null when there is
    no salary yet)
  - `Summary` contains:
    - `period`, `spendingMoney`, `fixedReserved`, `carriedIn`
    - `allowance`, `spentToday`, `leftToday`, `daysLeft`, `isLate`
    - `changeFromYesterday`, `daysToPayday`, `periodSpent`, `periodLeft`
    - `week: {start; budget; spent; left; days: DayStatus[]}` (always 7 days)
    - `categories: CategoryStatus[]`, `streak`, `mood`
  - `DayStatus {date; state:'ok'|'bad'|'now'|'fut'|'out'; spent:Paise; allowance:Paise}`
  - `CategoryStatus {category; weeklyBudget; spentWeek; leftWeek; spentPeriod; leftPeriod; status:'ok'|'careful'|'over'|'none'}`
  - `mood: 'happy'|'worried'|'sad'|'party'`
  - `leftoverOf(input, period): Paise` (what the closed period ended with; can be
    negative)
  - `daysToPayday` = max(0, plannedEnd − today + 1) with the expected payday treated as
    the planned end; shown as "N days to payday".

The formulas are exactly spec §7:
- **allowance(d)** = floor((spendingMoney − flexSpentBefore(d)) ÷ max(1, plannedEnd − d + 1)),
  then clamped at ≥ 0.
- **fixedReserved** = fixed expenses dated in the period, plus scheduled active fixed
  recurring occurrences from today to plannedEnd that have no entry yet.
- **carriedIn** = leftoverOf(previous period) if its choice is `carry`, or if the
  leftover is negative; otherwise 0.
- **Week:** budget = allowance(max(monday, start)) × (days of the week inside
  [start, plannedEnd]).
- **Category weekly budget** = round(monthly × 7 ÷ (plannedEnd − start + 1)).
- **Streak** = consecutive days ending yesterday, on or after `firstUseDate`, where
  flexSpent(d) ≤ allowance(d).
- **Mood:** `party` if a salary is dated today, or if streak ≥ 7 and
  `partyShownFor !== today`. Otherwise use spentToday/allowance: < 0.85 → `happy`,
  ≤ 1 → `worried`, > 1 → `sad`.
- **isLate** = today > plannedEnd.

Shared fixture `tests/budget/fixture.ts`:
- salary ₹65,000 on `2026-12-02`
- savings ₹10,000
- fixed recurring items:
  - Rent ₹18,000 on day 1
  - Insurance ₹1,500 on day 1
  - Gym ₹1,500 on day 1
  - Internet ₹799 on day 3
  - Phone ₹399 on day 15
  - Netflix ₹649 on day 19
- the entries generated for Dec 3/15 (and Dec 19 when today ≥ 19)
- categories: Groceries ₹2,800/month and Eating out ₹1,400/month

- [ ] **Step 1:** Write failing tests:
  - `derivePeriods` on salaries 2026-12-02 and 2027-01-04 →
    `[{start:'2026-12-02', plannedEnd:'2027-01-05', closedOn:'2027-01-03'}, {start:'2027-01-04', plannedEnd:'2027-02-05', closedOn:null}]`
  - fixture with today `2026-12-02` and no spending → `fixedReserved === 2284700`,
    `spendingMoney === 3215300`, `allowance === 91865`, `daysLeft === 35`
  - fixture plus flexible spends (Mon 14 ₹820, Tue 15 ₹690, Wed 16 ₹1,200, Thu 17 ₹310),
    today `2026-12-17`:
    - `leftToday === allowance − 31000`
    - `week.days.map(d=>d.state)` equals `['ok','ok','bad','now','fut','fut','fut']` when
      ₹1,200 exceeds Wednesday's allowance
    - `week.spent === 302000`
  - **Review Focus 1:** today `2027-01-08`, no new salary → `isLate === true`,
    `daysLeft === 1`, `allowance ≥ 0`
  - **Review Focus 2:** spending ₹50,000 flexible on 2026-12-03 → `allowance` on
    2026-12-04 `=== 0` and `leftToday ≤ 0`; `mood === 'sad'` on the day of the spend
  - **Review Focus 3:** with periods Dec and Jan, choice `carry`. Editing a December
    expense from ₹1,200 to ₹200 raises January `carriedIn` by exactly 100000. Deleting
    the January salary makes `summarize` on 2027-01-10 use the December period with
    `isLate === true`.
  - negative leftover with choice `save` → `carriedIn` is negative (always subtracted)
  - category: Groceries weekly budget `=== round(280000*7/35) === 56000`; status
    `careful` at 85% and `over` above 100%
  - streak: 5 good days in a row before today → `streak === 5`; an over-day resets it
- [ ] **Step 2:** Run `npx vitest run tests/budget`. It fails.
- [ ] **Step 3:** Implement `engine.ts` as pure functions with no IO. Build per-day
  spend maps once per call (O(entries + days)).
- [ ] **Step 4:** Run the tests. They pass.
- [ ] **Step 5:** Commit: `git commit -m "Add pure budget engine with spec §7 rules"`.

---

### Task 4: Recurring catch-up (pure) and the IndexedDB layer

**Files:** Create `src/budget/recurring.ts`, `src/db/db.ts`. Tests
`tests/budget/recurring.test.ts`, `tests/db/db.test.ts` (uses `fake-indexeddb/auto`).

**Interfaces:**
- Produces:
  - `dueOccurrences(rec: Recurring[], entries: Entry[], from: DayKey, to: DayKey): Omit<Entry,'id'|'createdAt'|'updatedAt'>[]`
    returns one occurrence per active recurring per month on its clamped day in
    [max(from, startDate), to], skipping dates that already have an entry with that
    `recurringId` and dates in `skippedDates`.
  - `openDb(name='tally-v1'): Promise<Db>`
  - `Db` methods: `all()` → `{entries,categories,recurring,choices,settings}`,
    `putEntry`, `deleteEntry(id)` (if the entry came from a recurring item, also adds its
    date to that item's `skippedDates`), `putCategory`, `putRecurring`,
    `deleteRecurring`, `putChoice`, `putSettings`, `replaceAll(data)`, `clear()`
  - `seedDefaults(db)` adds categories in this order: Groceries, Eating out, Transport,
    Shopping, Fun, Health, Chai & coffee, Gifts, Home, Bills (icon `phone`, grey), with
    no budgets. Settings defaults: savings 0, leftoverDefault `save`.
  - `runCatchUp(db, today)` writes `dueOccurrences` from `(latest salary start or firstUseDate)`
    to today, and returns the count.
- [ ] **Step 1:** Write failing tests:
  - recurring on day 31 in Feb 2027 → date `2027-02-28`
  - already-generated occurrences aren't duplicated
  - a deleted generated entry isn't recreated
  - **Review Focus 4:** catch-up from `2026-12-02` to `2027-01-03` for Rent on day 1
    creates exactly one entry, dated `2027-01-01`. Running it twice creates nothing new.
  - db round-trip: `putEntry` then `all()` returns it
  - `seedDefaults` is idempotent
- [ ] **Step 2:** Run. The tests fail.
- [ ] **Step 3:** Implement. Use object stores `entries`, `categories`, `recurring`,
  `choices` (keyPath `salaryEntryId`) and `settings` (single key `'settings'`).
  Generate ids with `crypto.randomUUID()`.
- [ ] **Step 4:** Run. The tests pass.
- [ ] **Step 5:** Commit: `git commit -m "Add IndexedDB layer and recurring catch-up"`.

---

### Task 5: App store, router, dock and sheet infrastructure

**Files:** Create `src/app/store.ts`, `src/app/router.ts`, `src/app/Sheet.tsx`,
`src/app/Toast.tsx`. Modify `src/app/App.tsx`, `src/main.tsx`. Test
`tests/app/store.test.ts`.

**Interfaces:**
- Consumes: `openDb`, `seedDefaults`, `runCatchUp`, `summarize`.
- Produces:
  - signals `data`, `today`, `summary = computed(() => summarize(data.value, today.value))`
  - actions `saveEntry(e)`, `removeEntry(id)`, `saveRecurring(r)`, `removeRecurring(id)`,
    `saveCategory(c)`, `saveSettings(patch)`, `chooseLeftover(salaryEntryId, choice)`,
    `refreshDay()`
  - `route` signal, plus `go(path)`
  - `<Sheet open onClose title?>` (bottom sheet, 8pt inset, 44pt radius, grab handle,
    swipe-down to close, focus trap)
  - `toast(msg)`
- Boot order: open db → seed → load → if `!onboardingDone` go `#/onboarding` → catch-up
  → `navigator.storage.persist()`.
- [ ] **Step 1:** Write failing tests:
  - after `saveEntry`, `summary.value.spentToday` increases by the amount
  - **Review Focus 4:** with a mocked clock moved from 23:59 to 00:01, then
    `document.dispatchEvent(new Event('visibilitychange'))`, `today.value` advances and
    `runCatchUp` is called once
- [ ] **Step 2:** Run. The tests fail.
- [ ] **Step 3:** Implement. Listen to `visibilitychange` and `focus`, and run a 60s
  interval that calls `refreshDay()`.
- [ ] **Step 4:** Run. The tests pass. Run `npm run dev` and check the dock switches
  between four empty screens.
- [ ] **Step 5:** Commit: `git commit -m "Add store, router, dock and sheets"`.

---

### Task 6: Art components

**Files:** Create `src/art/Yarn.tsx`, `Patchy.tsx`, `KraftTag.tsx`, `Scarf.tsx`,
`Basket.tsx`, `Spools.tsx`, `Tree.tsx`, `Clothesline.tsx`, `src/art/colors.ts`. Test
`tests/art/art.test.tsx`.

**Interfaces:**
- Produces:
  - `YARN: Record<YarnColor, {c:string; d:string; l:string; pastel:string}>` with values
    from the `CAT` table in `design/tools/build_v15.py`; `grey` = `#C9D3E2/#9FAEC4/#E6ECF5/#F3F6FA`
  - `<Yarn cx cy r color loose?/>` (SVG `<g>`), a direct port of `design/tools/yarn.py`:
    the same band list, strand offsets, occluder, groove, shade and outline. Clip-path
    ids come from `useId()`.
  - `ballRadius(frac, min, max): number = min + (max-min)*Math.sqrt(clamp01(frac))`
  - `<Patchy mood flip?/>` (`<use href="#cat-…">`)
  - `<KraftTag big small rot/>`
  - `<Scarf days={DayStatus[]}/>` (knit stripes per state; needles on `now`, with the
    knitted part = spent/allowance)
  - `<Basket items={CategoryStatus[]}/>` (first 4 by order with a budget; ball radius
    `ballRadius(leftWeek/weeklyBudget, 16, 42)`)
  - `<Spools days/>` (thread half-width `6 + min(1, spent/maxSpent)*11`; coral when
    `bad`; bare reel for `fut`)
  - `<Tree salary fixed savings toSpend/>` (child radius `14 + 30*sqrt(part/salary)`)
  - `<Clothesline bills={{dayLabel; icons; total}[]}/>` (evenly spaced, at most 4 tags,
    "+N more" on a 5th)
  - Every component has an `aria-label` that reads its figures (e.g. Scarf:
    "Monday within budget, Wednesday over budget, today in progress").
- [ ] **Step 1:** Write failing tests:
  - `ballRadius(0,16,42) === 16`
  - `ballRadius(1,16,42) === 42`
  - **Review Focus 2:** `ballRadius(-0.4,16,42) === 16`
  - `<Scarf>` with the Task 3 week renders 7 day labels and one element with
    `data-state="bad"`
  - `<Basket>` renders 4 balls and the text "₹1,240" for `leftWeek=124000`
  - aria-labels exist
- [ ] **Step 2:** Run. The tests fail.
- [ ] **Step 3:** Implement. Geometry, viewBox sizes and colours are taken from the
  matching functions in `design/tools/build_v14.py` / `build_v15.py`.
- [ ] **Step 4:** Run. The tests pass.
- [ ] **Step 5:** Commit: `git commit -m "Add yarn, Patchy and scene art components"`.

---

### Task 7: Home screen

**Files:** Create `src/screens/Home.tsx`, `src/screens/home.css`. Test
`tests/screens/home.test.tsx`.

**Interfaces:**
- Consumes: `summary`, art components, `greeting`, `formatINR`.
- Produces: a Home layout matching `mockups-v14-home.html`:
  - **header:** "{weekday, d Mon} · {daysToPayday} days to payday", greeting, streak chip
  - **hero:** rug; thread length grows with spentToday/allowance; Patchy flipped and
    using `mood`; the today ball with `r = ballRadius(leftToday/allowance, 26, 74)`; a
    kraft tag "{left today}" with "left today · of {allowance}"
  - **speech bubble**, in priority order:
    - late: "Salary late? Your budget is stretched to today."
    - over: "It's ok, tomorrow adjusts"
    - change > 0: "You saved {change} yesterday!"
    - morning with nothing spent: "Fresh ball today!"
    - otherwise: "Purr-fect day!"
  - **"This week's scarf":** with "{week.left} left"
  - **"Budget basket"** with "See all" → `#/budgets`
  - **empty state** (no salary yet): Patchy happy and a button "Log your salary" that
    opens the EntrySheet in income/salary mode
  - **over-today tag text:** "{abs} over today"
- [ ] **Step 1:** Write failing tests:
  - with the Task 3 fixture on 2026-12-17, the text includes "19 days to payday" and
    the formatted left-today amount
  - **Review Focus 1:** a late fixture shows "Salary late?"
  - **Review Focus 2:** an over fixture shows "over today"
  - no salary → a "Log your salary" button
- [ ] **Step 2:** Run. The tests fail.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run. The tests pass. Then check it visually with
  `npm run dev` + Playwright at 390×844 against `design/home-v14.png`.
- [ ] **Step 5:** Commit: `git commit -m "Add yarn Home screen"`.

---

### Task 8: Add / edit entry sheet

**Files:** Create `src/sheets/EntrySheet.tsx`, `src/sheets/Keypad.tsx`. Test
`tests/sheets/entry.test.tsx`.

**Interfaces:**
- Consumes: `saveEntry`, `removeEntry`, `parseKeypad`, `<Yarn>`, `<Patchy>`.
- Produces: `openEntrySheet(opts?: {entry?: Entry; mode?: 'expense'|'income'; salary?: boolean})`.
  The layout matches the v15 "Add expense" screen:
  - Patchy peeking, with "After this you still have {leftToday − amount} today" (or
    "That's {x} over today")
  - Expense/Income toggle
  - big amount
  - category yarn-ball grid (5 per row, non-archived, "More" opens Budgets)
  - note pill and date pill (native `<input type=date>`)
  - keypad
  - "Add expense" / "Add income" / "Save" button
  - for edits, a "Delete" text button
  - in income mode, a "This is my salary" switch, on by default when `salary:true`.
    Saving a salary navigates to `#/payday`.
  - the button is disabled while the amount is 0
  - the fixed flag is a "Bill (fixed cost)" switch, hidden in income mode
- [ ] **Step 1:** Write failing tests:
  - typing 1,2,0 shows "₹120"
  - choose Chai & coffee and save → `saveEntry` is called with `{amount:12000, categoryId:<coffee id>, type:'expense', date:today}`
  - editing an entry and pressing Delete calls `removeEntry(id)`
  - saving income with salary on routes to `#/payday`
- [ ] **Step 2:** Run. The tests fail.
- [ ] **Step 3:** Implement. Keypad keys are 48pt tall with a pressed state; no system
  keyboard for the amount.
- [ ] **Step 4:** Run. The tests pass.
- [ ] **Step 5:** Commit: `git commit -m "Add entry sheet with keypad and yarn categories"`.

---

### Task 9: Activity screen

**Files:** Create `src/screens/Activity.tsx`. Test `tests/screens/activity.test.tsx`.

**Interfaces:**
- Consumes: `data`, `summary.week`, `<Spools>`, `<Yarn>`, `openEntrySheet`.
- Produces: a layout matching v15 Activity:
  - "Spent this week {week.spent} of {week.budget}" and Spools
  - search matching note and category name, case-insensitive
  - filter chips All/Spent/Income/Bills (Bills = `isFixed`)
  - the thread timeline grouped by day, newest first, with a day knot coloured by that
    day's state and the day total
  - rows show the category icon, the note (or the category name if there's no note),
    "{category} · {HH:MM}", and the signed amount (income in green `#1E9E57`)
  - tapping a row opens `openEntrySheet({entry})`
  - empty state: "Nothing here yet" with Patchy happy
- [ ] **Step 1:** Write failing tests:
  - searching "swig" leaves only the Swiggy row
  - the Bills filter shows only fixed rows
  - day groups are ordered newest first
  - tapping a row opens the sheet with that entry
- [ ] **Step 2:** Run. The tests fail.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run. The tests pass.
- [ ] **Step 5:** Commit: `git commit -m "Add Activity screen with spools and thread timeline"`.

---

### Task 10: Money plan screen and its editors

**Files:** Create `src/screens/Plan.tsx`, `src/sheets/RecurringSheet.tsx`,
`src/sheets/AmountSheet.tsx`. Test `tests/screens/plan.test.tsx`.

**Interfaces:**
- Consumes: `summary`, `data.recurring`, `<Tree>`, `<Clothesline>`, `<Spools>`,
  `saveRecurring`, `removeRecurring`, `saveSettings`.
- Produces: a layout matching v15 Money plan:
  - period chip "{start d Mon} – {plannedEnd d Mon}"
  - Tree (salary, fixedReserved, savings, spendingMoney)
  - Patchy pill "That's about {allowance at period start} a day, or {×7} a week"
  - "Bills on the line" with `+ Add` → RecurringSheet, then the list of recurring
    items, where a tap edits
  - "Last 6 months": 6 spools of total flexible spending per period, labelled with the
    month of the period start, current one blue
  - if the sum of category budgets is greater than spendingMoney, a warning line: "Your
    category budgets add up to more than your spending money."
  - tapping the Savings ball opens AmountSheet("Savings each month")
  - `RecurringSheet`: name, amount (keypad), day of month 1–31, category, Bill/Income
    toggle, Delete
- [ ] **Step 1:** Write failing tests:
  - the fixture renders "₹22,847", "₹10,000" and "₹32,153"
  - adding a recurring Electricity ₹1,200 on day 7 → it appears on the clothesline
    under "7th", and `fixedReserved` grows by 120000 (if day 7 is still ahead)
  - the over-budget warning shows when the category budgets sum to more than spending
    money
- [ ] **Step 2:** Run. The tests fail.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run. The tests pass.
- [ ] **Step 5:** Commit: `git commit -m "Add Money plan with salary tree, bills line, history"`.

---

### Task 11: Payday, Budgets, Settings and backup

**Files:** Create `src/screens/Payday.tsx`, `Budgets.tsx`, `Settings.tsx`,
`src/db/backup.ts`. Tests `tests/db/backup.test.ts`, `tests/screens/payday.test.tsx`.

**Interfaces:**
- Consumes: `leftoverOf`, `chooseLeftover`, `saveCategory`, `Db.replaceAll`.
- Produces:
  - **Payday** (v15): confetti (none with reduced motion), party Patchy, the new ball
    with a bow, "A brand-new ball of yarn arrived · {salary}", and "You had {leftover}
    left last month. What should Patchy do with it?" with Save it (default =
    `leftoverDefault`) or Spend it (+{leftover ÷ days} a day). If the leftover is
    negative, show "Last month went {abs} over. That comes out of this month." with
    only a Continue button. Then the new daily budget and "Start the new month", which
    saves the choice (it becomes the default) and goes home.
  - **Budgets:** every category as a yarn ball row, with a monthly budget editor
    (AmountSheet), rename, icon/colour pick from the existing sets, reorder (up/down
    buttons), archive, and add category.
  - **Settings:**
    - Categories & budgets
    - Savings each month
    - Back up now (`navigator.share` with a File, falling back to a download)
    - Restore from file
    - About & privacy ("Your data stays on this phone. No accounts, no tracking.")
    - Reset everything (double confirm)
    - a 30-day backup reminder banner when `lastBackupAt` is older than 30 days
  - `exportBackup(data): Blob` (JSON
    `{app:'tally', version:1, exportedAt, entries, categories, recurring, choices, settings}`)
  - `parseBackup(text): {ok:true, data} | {ok:false, reason}`
- [ ] **Step 1:** Write failing tests:
  - export→parse round-trips equal data
  - **Review Focus 5:** `parseBackup('{"app":"other"}').ok === false`. Bad JSON is
    rejected. An entry with a non-integer amount is rejected. After a failed restore,
    `all()` is unchanged.
  - Payday with leftover 186000 and 33 days shows "+₹56 a day"; choosing Spend it
    calls `chooseLeftover(id,'carry')`
- [ ] **Step 2:** Run. The tests fail.
- [ ] **Step 3:** Implement. Restore validates everything first, then calls
  `replaceAll` in a single transaction.
- [ ] **Step 4:** Run. The tests pass.
- [ ] **Step 5:** Commit: `git commit -m "Add Payday, Budgets, Settings, backup and restore"`.

---

### Task 12: Onboarding, PWA build and the private test link

**Files:** Create `src/screens/Onboarding.tsx`, `public/manifest` via vite-plugin-pwa
config, `public/icons/*` (generated by `design/tools/export_icons.py`: a Patchy face on
`#3B7BFF` at 180/192/512, maskable). Modify `vite.config.ts`, `index.html`. Test
`tests/screens/onboarding.test.tsx`.

**Interfaces:**
- Consumes: `saveEntry`, `saveRecurring`, `saveSettings`, `runCatchUp`.
- Produces:
  - **Onboarding**, 5 steps:
    1. Welcome: Patchy, "Hi, I'm Patchy. I'll help your salary last the month.", plus
       the privacy line
    2. "When did your last salary arrive, and how much?"
    3. "Your monthly bills": quick-pick chips Rent, Electricity, Phone, Internet, Gym,
       OTT/Netflix, Insurance, EMI, each opening an amount and day; plus "Add another"
    4. "How much do you save each month?"
    5. "Roughly how much have you spent on everyday things since then?" (stored as one
       flexible entry "Before Tally" dated yesterday, skipped if 0)
    Then a summary listing the bills already paid since the salary date (from catch-up),
    each with a checkbox to untick. Done → Home.
  - **Add-to-home tip**, shown only when `!matchMedia('(display-mode: standalone)').matches`
    and on iOS: "Tap Share, then Add to Home Screen".
  - **Default build:** a PWA with manifest `{name:'Tally', short_name:'Tally', display:'standalone', background_color:'#ffffff', theme_color:'#ffffff', start_url:'./', scope:'./'}`.
    Workbox precaches all assets (`registerType:'prompt'`). The new version applies on
    the next launch with the toast "Updated ✨". `base: './'`.
  - **`preview` mode:** vite-plugin-singlefile, no service worker, one `dist-preview/index.html`.
- [ ] **Step 1:** Write a failing test: completing onboarding with salary ₹65,000 on
  2026-12-02, Rent ₹18,000 on day 1, Internet ₹799 on day 3 and savings ₹10,000, with
  today 2026-12-17 → `onboardingDone`. The summary lists Internet (Dec 3) as already
  paid; Home shows an allowance.
- [ ] **Step 2:** Run. It fails.
- [ ] **Step 3:** Implement onboarding, icons and the build config.
- [ ] **Step 4:** Run `npm test` (everything passes), `npm run build` (dist contains
  `manifest.webmanifest`, `sw.js`, icons) and `npm run build:preview` (one HTML file).
  Run `grep -E "https?://" dist-preview/index.html`: no external URLs except
  `http://www.w3.org` namespaces.
- [ ] **Step 5:** Run the end-to-end check with Playwright (iPhone 13 device descriptor)
  on `dist-preview/index.html`:
  - complete onboarding
  - add ₹120 Chai
  - Home's left-today drops by ₹120
  - Activity shows "Chai"
  - reload: data persists
  - screenshot every screen to `design/build-check/`
- [ ] **Step 6:** Commit: `git commit -m "Add onboarding, PWA build and single-file preview"`.
- [ ] **Step 7:** Publish `dist-preview/index.html` as a **private** claude.ai artifact.
  First call `describe_capabilities` to confirm IndexedDB persistence in artifacts; if
  it doesn't persist, say so in the hand-off. Give the owner the link to open on their
  iPhone. **Do not push to GitHub.** The owner tests first, and GitHub publishing is a
  separate, later request.

---

## Self-review notes
- **Spec coverage:**
  - features 1–9 → Tasks 8, 8 (salary), 7/9/10, 6/7/11, 9, 11, 4/10, 10 (Last 6
    months), 11
  - §7 rules → Task 3
  - edge cases → Tasks 3, 4, 12
  - visual → Tasks 6–11
  - privacy/CSP → Tasks 1 and 12
  - The spec mentions Week/Month views for Home; in the chosen yarn design the period
    view lives on Money plan (Task 10) and the week on Home (Task 7). This matches the
    approved mockups.
- **Hosting on GitHub Pages** is deliberately out of scope until the owner has tested
  the private link.
