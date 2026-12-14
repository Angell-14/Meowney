# Finance app ("Tally", working name) — Design

Date: 2026-12-14 · Status: draft, awaiting approval

## 1. Intent

A personal money app for one person, on their iPhone. Its job is to answer one
question at a glance: **"How much can I spend today, and this week, without running
out before my next salary?"** It also tracks where the money went.

The owner's salary arrives on an unpredictable day between the 1st and the 5th of each
month, so the app plans from one salary to the next, not by calendar month.

A second app (wellbeing) comes later and will be built and installed the same way.

## 2. Goals, non-goals, anti-goals

**Goals**
- Log an expense in under 5 seconds, in two or three taps.
- Show a trustworthy daily and weekly "left to spend" figure that adjusts every day.
- Weekly (Mon–Sun) and monthly (salary-to-salary) tracking.
- Look and feel like a polished native iPhone app, in a light theme.
- Work fully offline. Data never leaves the phone.
- Safe to publish as open source.

**Non-goals (first version)**
- Bank or payment-app connections (no open banking, no Apple Pay import, no CSV import).
- Multiple currencies (€ only), multiple users or sync, savings goals, multiple accounts,
  CSV export, app lock. Savings goals, accounts, CSV export and app lock are candidates
  for later.
- Dark theme. The design uses tokens so it can be added later.

**Anti-goals (it would count as a failure even if it works)**
- A generic "AI template" look: purple gradients, glass cards, stock dashboards.
- Any network request other than loading the app's own files and checking for updates.
  No third-party scripts, fonts, analytics or CDNs.
- A daily number the owner can't trust or understand. Every figure has to be explainable
  in one line on the screen.
- Losing data silently.

## 3. Constraints

- Delivered as an installable web app (PWA). It's hosted on GitHub Pages and added to the
  home screen from Safari ("Add to Home Screen").
- iOS Safari standalone mode: storage is per-origin and kept separate from Safari tabs.
  Data lives in IndexedDB, and the app calls `navigator.storage.persist()`.
- Deleting the home-screen icon deletes the data, which is why backup and restore are
  first-class features.
- Open source in a public GitHub repo. Nothing personal goes in the repo.
- Must respect iPhone safe areas (notch, home indicator) and feel right at 375–430pt widths.

## 4. Approaches considered (delivery)

| Approach | Trade-off | Decision |
|---|---|---|
| **PWA on GitHub Pages** | No Mac, free, works offline, instant updates. Some iOS web limits (no widgets, no Shortcuts trigger). | **Chosen** |
| Native SwiftUI | Best integration (widgets), but needs a Mac and Xcode. A free Apple ID install expires every 7 days, and a permanent install costs $99/year. | Rejected |
| Expo / React Native | Cross-platform, but still needs Apple developer signing to install permanently. | Rejected |

Automatic payment import was discussed (open banking, Apple Pay Shortcut, CSV import)
and dropped by the owner for now.

## 5. Market research: what we take, what we avoid

Apps reviewed: Copilot Money (Apple Design Award finalist 2024, widely seen as the design
leader), YNAB, Monarch, Buddy, Spendee, and the "safe to spend" daily-allowance apps
(Safe To Spend, Spend.Control, Allowmint, BUDGT, Daily Budget, Spendaily, DayWallet).

**Patterns we adopt**
- **One hero number** on the home screen (the daily-allowance apps). It answers
  "what can I spend today?" before anything else.
- **Rollover:** unspent money raises tomorrow's allowance and overspending lowers it
  (Spend.Control, Allowmint, Spendaily).
- **Pay-cycle budgeting:** the period runs from payday to payday, not by calendar month
  (SafeSpend, DayWallet).
- **Calm, data-first layout:** generous white space, categories with emoji, and bars that
  react to spending pace (Copilot).
- **Keypad-first entry:** the add screen opens straight to a big amount and a custom
  keypad, with the category as one tap (Next, Budget Entry). The system keyboard is
  never used for the amount.
- **Suggestions from history:** recent shop and category pairs as one-tap chips.
- **Colour-coded pace feedback** (BUDGT): on track, careful, over. Always paired with an
  icon and words, never colour alone.
- **Friendly guided setup** (Buddy's wizard), kept to a few steps.

**Patterns we avoid**
- Infographic overload and loud gradients (Spendee).
- Having to switch screens to see your budget after adding an expense. The add sheet
  shows "left today" live (a Spendee complaint).
- Paywalled basics, and setup flows where data can be lost (Buddy complaints).

## 6. Features (first version)

1. **Quick add:** expense or income, amount, category, optional note, date (defaults to today).
2. **Income:** includes a "Salary arrived" action that starts a new budget period.
3. **Overview:** daily allowance, plus Week and Month views.
4. **Category budgets:** a monthly amount per category, also shown pro-rated per week.
5. **Activity:** every entry grouped by day, searchable and filterable; tap to edit or delete.
6. **Categories:** a starter set with emoji. Each can be renamed, added, reordered,
   archived or deleted.
7. **Recurring entries:** fixed costs (rent, subscriptions, insurance) and other regular
   income, added automatically on their day.
8. **6-month chart:** spending per salary period.
9. **Backup and restore:** a JSON file via the iOS share sheet (Files/iCloud) and a
   file picker to restore. A gentle reminder appears if there's been no backup for 30 days.

## 7. Budget logic

**Budget period.** A period starts on the date the owner logs "Salary arrived". The
**planned end** is the 5th of the following month, inclusive, because the salary arrives
by the 5th at the latest. When the next salary is logged, the current period closes on
the day before, and the new one starts.

**Periods are derived, not frozen.** A period is defined by its salary entry. Everything
else (carried-in leftover, totals) is recomputed from entries, so editing a back-dated
entry, or moving or deleting a salary entry, updates every figure downstream. The only
stored decision per period is the leftover choice (savings or carry).

**Spending money** for the period:
```
spending money = salary + other income in the period
               + carried-over leftover (if the owner chose to carry it)
               − fixed costs due in the period (recurring expenses marked "fixed")
               − savings set aside (fixed amount, set in Plan)
```

**Fixed costs in the formula** = fixed entries already logged in the period, plus the
recurring fixed occurrences still scheduled between today and the planned end that
haven't been logged yet. A hand-logged fixed cost therefore reduces spending money, and
an edited generated entry counts at its edited amount. If a rent day (the 1st) falls
twice inside a planned period (salary on 1 Jan, planned end 5 Feb), both are reserved:
the Feb 1 rent really is paid from this period's money unless the salary arrives first,
and when it does, the new period takes it over.

**Other income** (non-salary, recurring or not) counts only once it's logged. It is
never projected ahead of time.

**Flexible spending** is every expense that isn't marked fixed.

**Daily allowance**, recalculated at the start of each day:
```
days left   = planned end − today + 1   (minimum 1)
allowance   = (spending money − flexible spent before today) ÷ days left
left today  = allowance − flexible spent today
```
So underspending raises tomorrow's allowance and overspending lowers it.

**Weekly:** weeks run Monday to Sunday.
```
week budget = allowance as of Monday (or the period start, if later)
              × days of this week inside the period
left this week = week budget − flexible spent this week
```
A week that crosses into a new salary period shows only the part that's in the current period.

**Monthly** = the whole period: spending money, spent so far, left, and days left.

**Category budgets** are monthly amounts. The Week view shows them pro-rated
(monthly × 7 ÷ days in the period). They are limits *inside* the spending money and do
not change the daily allowance. If the category budgets add up to more than the spending
money, Plan shows a warning.

**Status thresholds** (used for bars and the hero card):
- on track: under 85% of budget used, or spending at or below pace
- careful: 85–100%
- over: above 100%

Each status always shows an icon and a word, never colour alone.

**Edge cases**
- *Salary late (past the 5th):* days left is held at 1 and a banner says "Salary late?
  Your budget is stretched to today."
- *First use partway through a period:* onboarding asks for the last salary amount, the
  date it arrived, and "Roughly how much have you spent on everyday things since then?"
  (one number, can be 0). That number is stored as a single flexible "Before Tally"
  entry dated yesterday. Fixed costs whose day falls between the salary date and today
  are created as already paid, and the onboarding summary lists them so they can be
  unticked.
- *Leftover when a new salary is logged:* a sheet asks "You have €64 left from last
  period. Move to savings or add to this month?" Savings is the default, and the choice
  is remembered as the default for next time. If the period ended in the minus, the sheet
  says so and that amount is subtracted from the new period.
- *Recurring entries due while the app was closed* are created the next time it opens
  (catch-up), each dated on its due day.
- *Back-dated entries* move into the right day, week and period, and allowances are
  recomputed.
- *A fixed cost logged by hand* (marked as fixed) counts as fixed, not flexible.

## 8. Information architecture

A tab bar with four tabs and a raised centre **+** button:

| Tab | Purpose |
|---|---|
| **Home** | Hero "left today", Week/Month switch, category budgets, upcoming recurring, recent entries |
| **Activity** | Full history, search, filters (All / Expenses / Income), day groups with day totals |
| **+** | Opens the Add sheet from anywhere |
| **Plan** | Salary period setup: salary, fixed costs (recurring), savings, resulting spending money, category budgets, 6-month chart |
| **Settings** | Categories, backup and restore, about/privacy, reset |

**Sheets:** Add/Edit entry, Salary arrived, Leftover choice, Recurring editor,
Category editor.

**Onboarding (first launch, 4 steps):** welcome and privacy promise → last salary
(amount and date) → fixed costs (pick from common ones: rent, phone, internet, gym,
streaming, insurance, or add your own) → savings amount → done, showing the first
daily allowance. Step 5 is the tip for adding the app to the home screen, shown only when
the app is opened in a normal Safari tab.

## 9. Visual design (light theme, blue) — v2

v1 (warm beige, dark-green hero card, emoji tiles) was rejected by the owner as looking
"AI-made". v2 follows current native iPhone apps: Apple's own apps, and real finance apps
such as Cashew (its App Store screenshots were reviewed). It uses iOS grouped lists, iOS
type sizes, an iOS 26-style floating tab bar, the iOS decimal keypad, and blue as the
only brand colour.

**Character:** looks like it belongs on the iPhone, not like a template. It's plain and
confident, gets its order from typography and spacing, and uses colour only for meaning.

**Colour tokens**

| Token | Value | Use |
|---|---|---|
| `bg` | `#F2F2F7` | App background (iOS grouped background) |
| `surface` | `#FFFFFF` | Grouped lists, cards, sheets |
| `sep` | `#E6E6EB` | Row separators (inset to the text) |
| `fill` / `fill-2` | `#EEEEF2` / `#E3E3E8` | Progress tracks, segmented control, search field |
| `label` | `#0B0B0F` | Primary text |
| `label-2` | `#6C6C72` | Secondary text |
| `label-3` | `#A3A3AA` | Tertiary text, axis labels |
| `blue` | `#0A6CFF` | Brand: buttons, links, active tab, today, progress |
| `blue-soft` | `#A9C9FF` | Past days and months in charts, savings segment |
| `blue-tint` | `#E8F1FF` | Info callouts, salary icon background |
| `green` | `#1E9E4A` | Income, "On track" |
| `orange` | `#E07A00` (fill `#FF9F0A`) | "Almost at limit" |
| `red` | `#E5352B` | Over budget |

**Category icons:** a round 38pt badge with a light tint and a coloured line glyph, as
in Cashew, Apple Wallet and Revolut. Each category always shows its name next to the
badge, so colour is never the only identifier. Fixed costs use neutral grey badges.

**Typography:** system font (SF Pro). Money uses SF Pro Display, bold, with tabular
numbers. Large titles are 34 bold, section headers 22 bold with a blue "See all", rows
17 regular with 13pt secondary lines (iOS sizes).

**Components:** iOS large-title headers; inset grouped lists (16pt radius) with inset
separators; iOS segmented control (Week / Month, Expense / Income); a floating capsule
tab bar (Home, Activity, Plan, Settings) with a separate round blue **+** button; sheets
with blue **Cancel** and **Add** text buttons; the iOS decimal keypad; iOS checkmark rows
for single choices.

**Charts:** blue bars, light blue for past values and full blue for today or this month,
red only for an over-budget day, and a dashed line for the daily budget. Only today's or
the highlighted bar gets a value label. Tapping a bar shows its value.

**Motion and accessibility:** as in v1. iOS sheet and spring timing; respects Reduce
Motion; WCAG AA text contrast; VoiceOver labels; Dynamic Type.

## 10. Data model (IndexedDB)

- `entries`: id, type (expense|income), amount (integer cents), categoryId, note, date
  (YYYY-MM-DD), isFixed, isSalary, recurringId?, createdAt, updatedAt
- `categories`: id, name, emoji, monthlyBudget (cents|null), order, archived
- `recurring`: id, type, amount, categoryId, note, dayOfMonth, isFixed, active,
  lastGenerated (YYYY-MM-DD)
- `periods`: id, startDate, salaryEntryId, plannedEnd, carriedIn (cents),
  savingsSetAside (cents), closedOn?
- `settings`: savingsDefault, leftoverDefault, lastBackupAt, onboardingDone

Money is stored as integer cents, never floats. The backup file is a versioned JSON of
all stores.

## 11. Privacy and security

- No network calls other than loading and updating the app's own files from the same
  origin. A Content-Security-Policy restricts scripts, styles, images and connections to
  `'self'`.
- No third-party code at runtime. Dependencies are build-time only and bundled.
- The repo contains only code. The README recommends two-factor login for the GitHub
  account.

## 12. Hosting and the second app

Each app gets its own public repo and lives at `<username>.github.io/<repo>/`. Both
share one origin, so each uses its own IndexedDB database name and its own
service-worker scope (its repo path). The visual tokens and components are copied, not
shared as a package, so each app stays simple to build on its own.

## 13. Mockups

`design/mockups.html` (v2, rendered to `design/s1–s6.png` and `mockups-overview.png`; v1 kept as `mockups-v1*`) shows Home (week and month), Add
expense, Activity, Plan, and Salary arrived. Numbers in the mockups are sample data.
Number format: `€1,234.56`. The amount keypad uses `.` as the decimal key.

## 14. Left to the builder

- Framework and tooling. Keep the runtime small, with no CDN. Unit tests for the
  budget maths are required.
- Exact animation curves and the empty-state copy (follow the tone: short and friendly).
- Service-worker update strategy. New versions should apply on the next launch, with a
  small "Updated" toast.
