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
- Fun and pretty: Patchy the cat and the yarn world, white background, blue as the main colour.
- Work fully offline. Data never leaves the phone.
- Safe to publish as open source.

**Non-goals (first version)**
- Bank or payment-app connections (no open banking, no Apple Pay import, no CSV import).
- Multiple currencies (₹ only), multiple users or sync, savings goals, multiple accounts,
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
- on track: under 85% of that budget used
- careful: 85% to 100%
- over: more than 100%

There is no separate "pace" rule.

Each status always shows an icon and a word, never colour alone.

**Edge cases**
- *Salary late (past the 5th):* days left is held at 1 and a banner says "Salary late?
  Your budget is stretched to today."
- *First use partway through a period:* onboarding asks for the last salary amount, the
  date it arrived, and "Roughly how much have you spent on everyday things since then?"
  (one number, can be 0). That number is stored as a single flexible "Before Tally"
  entry (category "Other") dated on the salary day. `firstUseDate` is the onboarding day:
  days before it are never shown as over and the streak starts there. Fixed costs whose day falls between the salary date and today
  are created as already paid, and the onboarding summary lists them so they can be
  unticked.
- *Leftover when a new salary is logged:* a sheet asks "You had ₹1,860 left last month.
  What should Patchy do with it?" (Save it / Spend it) Savings is the default, and the choice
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
streaming, insurance, or add your own) → savings amount → spent since (only if the
salary came before today) → everyday budgets (Groceries 20%, Eating out 10%, Transport 8%,
Shopping 8% of spending money, rounded down to ₹100, each editable or clearable) → done,
showing the first daily allowance. The Home basket always shows four balls: budgeted
categories first, then unbudgeted ones as whole balls tagged "+ set budget" that open the
category editor. Step 5 is the tip for adding the app to the home screen, shown only when
the app is opened in a normal Safari tab.

## 8b. "Yarn, alive" (v16, built)

Duolingo-inspired layer on the yarn direction; mockups in `design/mockups-v16.html`.
- **Tactile pieces:** buttons, keys, chips, tiles, pills and cards have a 2px edge and a solid
  4–5px bottom edge, and sink when pressed. Primary buttons are uppercase. The dock is a solid
  white bar with the active tab as a highlighted tile and a rounded-square + button.
- **Home:** a stats row (streak, days to payday, left this week), greeting with date, the hero
  (Patchy's bubble top-left, the price tag top-right above the ball, never overlapping), "This
  week" as a path of yarn knots (✓ good, ! over, glowing today, grey future, plain before first
  use), then the basket. Section headings get 28px above them.
- **Motion:** Patchy breathes, hops when you log something for today; the ball shrinks smoothly.
- **Celebration:** the first time the app opens after a day under budget on which you logged
  something yourself, a full-screen "Purr-fect day!" (or 3/7/14/30-day streak headline) with
  Saved / Streak / Today tiles. Shown once per day (`settings.celebratedFor`).
- **Activity:** summary card with a thick progress bar, each day's entries in a card.
- **Tags:** chunky white tags (2px edge, 4px bottom edge, Fredoka numbers) replace the kraft
  tags everywhere. The Home tag ties onto the yarn's loose end and swings gently.
- **Font:** Nunito everywhere (self-hosted, latin + latin-ext so ₹ is drawn in the same font as the
  numbers; Fredoka had no ₹). Headings and numbers 800, screen titles 900, body 700.
- **Spacing and radius scales** (tokens in `src/styles/tokens.css`): spacing on a 4/8 scale
  (4, 8, 12, 16, 20, 24, 32, 40); 20 at screen edges, 32 above a section heading and 12 below
  it, 12 above and below list rows, 16 inside cards. Radii: 12 small controls (inputs, keys,
  icon tiles), 16 buttons/tiles/bubbles, 24 cards, 36 sheets, full for pills. Nested corners
  are concentric (sheet 36 − 20 padding = 16 for its buttons). Small controls get a 44×44pt
  hit area.

## 8c. Statement import and money check-up (built)

- **Import** (`#/import`, from Settings and the check-up): CSV/TSV/TXT and Excel (.xlsx/.xls via SheetJS
  0.20.3 from the SheetJS CDN, lazy-loaded). Read on the phone. Finds the header row and columns
  (Withdrawal/Deposit, or Amount + Dr/Cr, or signed Amount); manual column picker as fallback,
  remembered per header. Only spending is imported. Merchant names are cleaned from narrations
  (UPI/POS strings) and categories guessed from a list of common Indian merchants; bills are marked
  fixed. Anything matching a spend already in the app (same amount within 2 days) is a duplicate and
  left out. Real spends covering the "Before Meowney" period replace that guess. Every line is
  reviewed (tick, category) before saving; entries are marked `imported`.
- **Statements that run into this month** (e.g. 1 Oct – 14 Dec): spends since this pay period
  started count toward this month's budget, and the review says how many and how much. Bills
  the app booked (incl. "not paid yet" at setup) match the real payment within 10 days; a hand-
  logged spend matches the same day within 5%. Importing the same file twice adds nothing. The
  "Before Meowney" guess is replaced automatically only when the statement reaches the day before
  you started; otherwise the review asks, naming the days the statement doesn't cover.
- **Money in** from a statement is sorted, each line changeable in the review: salary → skipped
  (already in the app; matched within 2% and 5 days and tagged "Already in"); transfers between
  your own accounts / FDs → skipped; refunds and cashback → saved as income with `refund: true`
  and the category it came back to (the check-up subtracts it there; this month it adds back to
  the budget); money from people and interest → income (this month it raises the budget).
  Money in already in the app is a duplicate.
- **Check-up** (`#/checkup`, from Plan and Settings): last month or last 3 months, scaled to a month
  when less data exists (needs a week). Where everyday money goes by category; top places; small
  spends that add up (≤₹300, ~4+/month); subscriptions (same place, same amount, once a month on
  about the same day, 2+ months; essentials like rent/internet/EMI listed but never told to cancel);
  weekend vs weekday. Tips are ranked by monthly saving; budget tips apply with one tap.
- **Second opinion:** "Share summary" sends category totals and shops (never people you paid) to the
  iOS share sheet, e.g. the Claude or ChatGPT app. Nothing leaves the phone unless shared.

## 9. Visual design — **Yarn** direction (chosen) · Home v14

The owner compared v12 (jar shelf) with v13 (yarn) and chose **yarn**, because it
looks cleaner and less crowded. The polished version is **Home v14**
(`design/mockups-v14-home.html`, `design/tools/build_v14.py`; yarn drawing in
`design/tools/yarn.py`).

**Home v14:**
- **Header:** the date plus "N days to payday" on one small line, the greeting (time
  of day), and the streak chip.
- **Hero:** Patchy sits on a round rug, turned toward today's **ball of yarn** and
  reaching a paw out to it.
  - **The ball is today's money.** Its size follows what's left: big and full each
    morning, smaller as you spend.
  - **A loose thread unrolls across the rug** as money is spent; the longer the
    thread, the more spent.
  - **A kraft tag tied to the ball's loose end** gives the amount in handwriting:
    "₹610 · left today · of ₹920".
  - **Patchy's speech bubble** carries the rollover news ("You saved ₹45 yesterday!",
    "Fresh ball today!").
- **"This week's scarf":** a knitted scarf with one stripe per day, Monday to Sunday:
  - blue knit for days within the allowance
  - coral knit for days that went over
  - today half-knitted, with two knitting needles stuck in it
  - future days as dashed outlines
  - a blue fringe at the start and a dashed fringe at the end
  The week's remaining money is on the right of the title.
- **"Budget basket":** a woven wicker basket with one yarn ball per category, in the
  category's colour. **Ball size follows the share of the budget left**
  (r = 16 + 26·√fraction). Kraft tags on the rim show the icon and amount left; the
  name sits under the basket, with a warning ("nearly gone!") when needed. "See all"
  opens every category.
- **Yarn ball drawing:** wrapped bands of 4 light strands each, with each band hiding
  the ones under it, darker groove lines, a soft shade at the bottom right, a dark
  outline, a floor shadow and a curly loose end.

**All screens in yarn** (`design/mockups-v15.html`, `design/tools/build_v15.py`).
Sample data is Indian (Zepto, Swiggy, Myntra, metro card, chai):
- **Add expense:**
  - **Sheet:** a floating sheet with Patchy peeking over its top edge, and a bubble
    saying "After this you still have ₹490 today".
  - **Amount:** a big "₹120".
  - **Categories are small yarn balls** in each category's colour, with the icon on a
    white centre badge; the selected one has a blue ring and a tick.
  - **Below:** note and date pills, a plain keypad, and the main button.
- **Activity:**
  - **This week as thread spools**, one per day. The thicker the thread, the more
    spent; coral thread means the day went over, blue is today, and future days are
    bare wooden reels. Each spool shows its amount.
  - **Search and filters:** a search field and filter chips.
  - **Timeline:** a wavy yarn thread runs down the side, with a small yarn "knot" per
    day (blue if fine, coral if over) and the day's entries hanging off it.
- **Money plan:**
  - **The salary as a big gold yarn ball** with a kraft tag ("₹65,000 · your salary").
    It splits along three threads into three balls sized by share: fixed costs
    (lilac), savings (green) and to spend (blue), with amounts under them.
  - **Daily amount:** a Patchy pill, "That's about ₹920 a day, or ₹6,440 a week".
  - **"Bills on the line":** a clothesline with wooden pegs holding kraft tags, one
    per due date (1st, 3rd, 15th, 19th), each with the bill icons and total, evenly
    spaced. The bill list follows.
- **Payday:** a full screen with confetti and party Patchy next to **a brand-new yarn
  ball tied with a pink bow** ("A brand-new ball of yarn arrived · ₹65,000"); then
  "You had ₹1,860 left last month. What should Patchy do with it?" with **Save it**
  and **Spend it** buttons (+₹56 a day), the new daily budget (₹975 for 33 days), and
  "Start the new month".
- **Patchy's moods:** a 2×2 grid, each mood with a matching yarn state:
  - happy: a full ball
  - worried: a tiny ball
  - sad: a tangled coral thread
  - party: a gold ball
  Each has a speech pill.

## Earlier Home: v12 "jar shelf" (runner-up, kept for reference)

**Currency: Indian rupees (₹ / INR)**, replacing € everywhere:
- Indian digit grouping (`₹1,24,500.00`); amounts can drop the paise on Home
  (`₹610`).
- Coins carry a ₹ mark.
- Fredoka has no ₹ glyph, so every font stack is `Fredoka, Nunito, …` and the ₹ falls
  back to Nunito. Caveat and Nunito include ₹ in their latin-ext subsets, which are
  bundled.

**Home v12** (`design/mockups-v12-home.html`, `design/tools/build_v12.py`). The owner
liked v11's thinking (the "jar method": money lives in jars on Patchy's shelves) but
found it crowded, so v12 keeps the idea with less on screen:
- **Week garland:** the 7 coins only. The week-total tag moved to a sticky note.
- **Window:** a plain arched window with the time-of-day sky and little rooftops. No
  curtains, rod or books; one small plant.
- **Patchy and today's jar:** Patchy sits facing today's jar and waves at it. The
  kraft label reads "₹610 · left today · of ₹920". **Patchy's speech bubble carries the
  rollover news** ("You saved ₹45 yesterday!" or "New day, full jar!").
- **Two sticky notes only:** "19 days · till payday" and "₹3,420 · left this week".
- **Budget jars:** one shelf of small category jars, each with a coloured lid, a liquid
  fill for what's left, and a kraft label with the icon and amount. Only the name sits
  under the shelf, plus a warning ("nearly gone!") when there is one. The shelf scrolls
  sideways; "See all" opens every jar.

## Earlier Home: v10 "Patchy's cozy corner" (kept for reference)

**Home v10** (`design/mockups-v10-home.html`, built by `design/tools/build_v10.py`)
replaces v9 Home. The owner found the big floating blue amount "off" and asked for a
more creative, real-world-inspired idea. Home is now a little illustrated room:
- **Window shows the real time of day:**
  - **Evening/night:** a navy sky, crescent moon, stars and dark clouds.
  - **Morning/day:** a light sky with the sun and white clouds.
  - The greeting matches ("Good morning" / "Good evening").
- **The week as fairy lights:** 7 coins hang on a string above the window (gold = good
  day, red ✕ = over, today glowing, future dashed), with a kraft-paper tag at the end
  saying how much is left this week.
- **A wooden shelf** with a small plant. Patchy sits on it, waving, with a speech
  bubble ("Purr-fect day!", or "New day, full jar!" in the morning).
- **The coin jar on the shelf is today's money:** it fills with coins each morning and
  empties as you spend. **Today's amount is handwritten on a kraft label** tied to the
  jar with twine ("€23.60 · left today · of €36.40"), in **Caveat** (a handwriting
  font, self-hosted) with dark ink. There's no big blue number any more.
- **Below the scene:** a three-stat row (spent today, days to payday, change from
  yesterday), then the **budget bubbles**.

The other screens stay as in v9 below.

## v9 notes: creative, card-free screens + fluffy Patchy

**v9** (`design/mockups-v9.html`, built by `design/tools/build_v9.py`) is the owner's
favourite direction ("I love this homescreen"). It's built around illustrations on
plain white, with very few boxed cards.

**Patchy v2** (`tools/patchy2.py`) is fluffier and cuter:
- Fur drawn as a cloud outline (many overlapping circles), with cheek tufts, a chest
  tuft and a tuft on top of the head.
- Tabby stripes on the forehead and an orange patch over one eye and ear.
- Bigger sparkly two-tone eyes and sparkly blush.
- A fluffy orange tail with a white tip, and pink toe beans on raised paws.
- The same moods, plus the peek/paws poses.

**Screens:**
- **Home:** the big blue amount on white; Patchy next to a glass **coin jar** for
  today's money (it empties as you spend and refills each morning); a three-stat row
  with no box; the **week as a garland** of 7 coins hanging on a string; and **budget
  bubbles**, circles filled like small tanks where size is the budget and the water
  level is what's left.
- **Add expense:** a floating sheet with Patchy peeking over its top edge, saying
  "After this you still have €X today"; round category buttons; a plain keypad.
- **Activity:** this week as **coin stacks** per day (height = spending, red top coins
  above the daily line, today in blue), then a **timeline**: a dashed line with day
  coins as nodes and entries hanging off it.
- **Money plan:** the salary as a big number that "splits into three jars" (fixed
  costs lilac, savings mint, to spend blue; fill = share of salary); a Patchy pill
  with the daily and weekly amounts; **bills on a month strip** (1–31 dots, bill icons
  hanging over their days); then a plain list.
- **Payday:** a full screen with confetti, party Patchy next to a jar filling with
  falling coins, the salary amount, a "Save it" / "Spend it" choice as two big round
  buttons, the new daily budget inline, and the main button.
- **Patchy's moods:** four moods on soft colour blobs, each with a speech pill.

### v7 notes (layout details superseded by v9 where they differ)

**v7** (`design/mockups-v7.html`, built from `design/v7-src.html`) keeps v6's
ingredients and reworks the layout to look more polished:
- **Home hero:**
  - **Card:** a solid blue (`#3B7BFF`) card, 32pt radius, with faint white paw prints.
  - **Patchy:** peeks over the card's top edge, head behind the card, paws resting on
    it (`cat-peek` + `cat-paws` in `tools/patchy.py`), with a speech pill such as
    "Purr-fect day!" next to them.
  - **Content:** today's amount in big Fredoka, an "of your €X daily budget" chip and an
    8-segment progress bar.
  - **Three mini stats:** spent today, days to payday, and the change from yesterday.
- **Header:** a round Patchy avatar, the date and "Good evening" (greeting by time of
  day), and a flame streak chip.
- **Week:** the coins sit on a thin track, blue up to today; today's coin is larger and
  glows.
- **Budget tiles:** a pastel tile with the category icon in a white circle *inside* its
  progress ring, then the name, the amount left and "left of €X" (or a warning line).
- **Dock (iOS 26 style):** a floating glass capsule with four tabs (Home, Activity,
  Plan, Settings), and a separate round blue **+** button to its right.
- **Add expense:**
  - **Sheet:** a floating sheet 8pt in from the edges.
  - **Amount and feedback:** a big amount, then a mint pill with a Patchy face saying
    "After this you still have €X".
  - **Categories:** round pastel category buttons; the selected one gets a blue ring and
    a tick badge.
  - **Keypad:** plain number keys with no boxes, and a pressed state.
  - **Button:** a pill-shaped primary button.
- **Activity:**
  - **Top card:** "Spent this week" with a 7-day bar chart and a daily-budget line.
  - **Search and filters:** a pill search field and dark selected filter chips.
  - **List:** day groups with that day's coin; rows show a round pastel icon, the name,
    the category and time, and the amount.
- **Money plan:** a donut chart of salary → fixed costs, savings and money to spend,
  with a legend; a pill saying "That's €X a day, or €Y a week"; and the list of fixed
  costs.
- **Payday:** party Patchy with confetti, the salary amount, side-by-side "Save it" /
  "Spend it" choice cards with ticks, a blue "New daily budget" card and the main button.
- **Patchy's moods:** a 2×2 grid of mood cards, each with a speech quote.

### v6 notes

**v6 change on top of v5** (`design/mockups-v6.html`):
- **Background is plain white** (`#FFFFFF`).
- **Glass surfaces stay**, retuned so they read on white:
  - **Cards, chips, search, fields and keys:** a very light cool-grey frosted fill
    (`rgba(246,249,253,.92)` → `rgba(238,243,250,.8)`), a white top highlight, a 1px
    hairline (`rgba(20,48,92,.05)`) and a soft blue-grey shadow.
  - **Tab bar:** a white glass capsule with a stronger shadow; the active tab is a
    `#EAF2FF` lens.
  - **Pastel tiles and the blue buttons:** unchanged.

### v5 notes

**v5 changes on top of v4** (`design/mockups-v5.html`):
- **No emoji anywhere in the UI.** A custom "sticker" icon set replaces them:
  - **Style:** chunky rounded shapes, flat pastel fills and a 1.8pt navy (`#14305C`)
    outline on a 32×32 grid.
  - **Source:** generated by `design/tools/icons.py`.
  - **Category and cost icons:** groceries, eating out, transport, shopping, fun,
    health, coffee, gifts, home/rent, phone, insurance, internet, gym, TV/streaming,
    salary, savings (piggy), wallet, more.
  - **Extras:** streak flame, paw, party popper.
  - **UI icons:** pencil, calendar, search, backspace, close, plus.
  - **Tab icons:** home, activity (receipt), plan (target), settings. Inactive tabs are a
    grey outline; the active tab is a blue outline with a light-blue fill.
  - **Placement:** icons sit on their category's pastel tile.
- **Flat background:** one solid `#E8F1FF`, with no gradients or blurred blobs (the
  owner found the gradients "AI-looking"). Glass surfaces stay (frosted white
  62–88%, a bright edge and highlight); on the phone they blur the content scrolling
  under them.
- Pastel tiles are a little more opaque (80–85%) so they stay clear on the flat
  background.

### v4 notes

**v4 changes on top of v3** (`design/mockups-v4.html`):
- **Mascot is Patchy**, a fluffy white cat with orange patches (left ear, right side of
  the head, back and tail) and pink inner ears and nose. Patchy is drawn as inline SVG,
  generated by `design/tools/patchy.py`, with the same four moods as below (happy and
  waving, worried, sad, party with a party hat). Wherever v3 below says "Pip", read
  "Patchy". Tone: gentle cat puns, used sparingly ("Purr-fect! 🐾").
- **iOS "Liquid Glass" style:**
  - **Glass surfaces:** cards, tiles, chips, the search field, the tab bar, keys and
    sheets are frosted, see-through glass: a white gradient at 38–72% opacity,
    `backdrop-filter: blur(26px) saturate(180%)`, a bright 1px edge and an inner top
    highlight.
  - **Colour behind the glass:** soft blurred blobs (peach, lilac, mint, blue) over the
    sky gradient.
  - **Tinted tiles:** pastel tiles become tinted glass, with the pastels at 55–60%
    opacity.
  - **Sheets:** float 8pt in from the screen edges, with a 46pt radius over a blurred,
    dimmed background.
  - **Buttons:** the primary button and **+** are blue glass with a highlight.
  - **Tab bar:** the active tab sits in a light glass lens.
  - **Clouds:** removed.

### v3 base (still applies unless changed above)

History: v1 (beige and dark green) and v2 (plain iOS, blue) were rejected as
"looking AI-made" and "not fun". From three playful directions (`design/styles.html`)
the owner picked **C (mascot)** and **A (candy pastels)**. v3 combines them.

**Inspirations:**
- Duolingo and Finch, for a mascot with moods and streaks.
- Buddy and Cashew, for pastel tiles, a bubbly rounded look and emoji categories.
- Daily-allowance apps, for one big "spend today" number.

**Character:** fun, warm and encouraging. It celebrates good days and never scolds.

**Pip, the mascot:** a round blue character with a € on its belly. It lives on Home in a
speech bubble that gives today's number. Pip has four moods, driven by the same status
rules as §7:
- happy: under 85% of today's budget used
- worried: 85% to 100%
- sad: over budget. The message is always kind: "It's ok! Tomorrow's budget adjusts."
- party: payday, or a 7-day streak

Pip is drawn as inline SVG, with no image files.

**Streak:** the number of days in a row ending yesterday where flexible spending stayed
within that day's allowance. It's shown as a "🔥 5 days" chip on Home. A 7-day streak
triggers party Pip once.

**Week as coins:** 7 coins, Monday to Sunday.
- gold coin: day within allowance
- red coin with ✕: over
- today: a blue ring that fills as you spend
- future days: dashed outline

Activity uses the same coin next to each day's total.

**Colour tokens**

| Token | Value | Use |
|---|---|---|
| `sky` background | gradient `#C6E3FF` → `#E2F0FF` → `#F4F9FF` | App background, with soft white clouds on top screens |
| `surface` | `#FFFFFF` | Cards (28pt radius, soft blue shadow) |
| `ink` / `ink-2` / `ink-3` | `#14305C` / `#4F6A8F` / `#8FA3C0` | Text (navy, not black) |
| `blue` | `#2F7BFF` (dark `#1857D6`, light `#BFD6FF`, extra-light `#E6F0FF`) | Brand, Pip, buttons, today, main numbers |
| Pastels (tile background / accent) | peach `#FFE7D6`/`#FF8A3D`, lemon `#FFF3BF`/`#E5A800`, mint `#D9F5E6`/`#22A861`, lilac `#ECE6FF`/`#7B5CF0`, rose `#FFE3EC`/`#F0507F`, sky `#DDF1FF`/`#1C9BD8` | Category tiles and rings, plan legend, choices |
| `coin` | `#FFC93C` (rim `#E9A700`) | Good days |
| `coral` | `#FF8080` | Over-budget days |

Each category has a pastel and an emoji. Category names are always shown, so colour is
never the only identifier.

**Typography:**
- **Fredoka** for headings, numbers and buttons (rounded and friendly).
- **Nunito** for body text.
- Both are self-hosted (woff2 bundled with the app, no Google request at runtime), and
  numbers use tabular figures.

**Components:**
- Rounded cards (28pt) and 2×2 pastel budget tiles, each with a progress ring.
- A white floating tab bar (Home, Activity, Plan, Settings) with emoji icons that are
  greyed out when inactive, and a raised blue rounded-square **+** in the middle.
- Bottom sheets with a grab handle and a round ✕.
- Pill toggles, pastel category tiles (56pt, 20pt radius) and rounded keypad keys.
- A big blue primary button, 58pt high with a 22pt radius.

**Screens (mockups):** Home (week), Add expense, Activity, Money plan, Payday sheet, and
Pip's moods. The Month view, Settings and onboarding follow the same parts. Onboarding
introduces Pip.

**Motion:**
- Pip bounces gently when its mood changes.
- Coins flip when a day closes.
- Confetti on payday.
- Numbers count up.
- All motion is off when Reduce Motion is on.

**Accessibility:** WCAG AA contrast for text (navy on white and pastels); Pip and the
coins have VoiceOver labels ("Wednesday: over budget"); status is always given in words
too.

## 10. Data model (IndexedDB)

- `entries`: id, type (expense|income), amount (integer cents), categoryId, note, date
  (YYYY-MM-DD), isFixed, isSalary, recurringId?, createdAt, updatedAt
- `categories`: id, name, icon (icon-set name), color (yarn colour key), monthlyBudget
  (paise|null), order, archived
- `recurring`: id, type, amount, categoryId, note, dayOfMonth (1–31, clamped to the
  month's length), isFixed, active, startDate (YYYY-MM-DD), skippedDates (dates whose
  generated entry was deleted, so catch-up doesn't recreate them)
- `periodChoices`: salaryEntryId, leftoverChoice (save|carry). Periods themselves are
  derived from salary entries (§7); nothing else about a period is stored.
- `settings`: savingsPerPeriod, leftoverDefault, lastBackupAt, onboardingDone,
  partyShownFor

Money is stored as integer paise (1/100 rupee), never floats. The backup file is a versioned JSON of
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

**Final:** `design/mockups-v15.html` (rendered to `mockups-v15-overview.png`), with
Home in more detail in `mockups-v14-home.html`. Earlier rounds are kept for history.
Numbers in the mockups are sample data. Number format: Indian grouping, `₹1,24,500.00`
(no paise shown on Home when the amount is whole). The amount keypad uses `.` as the
decimal key.

## 14. Left to the builder

- Framework and tooling. Keep the runtime small, with no CDN. Unit tests for the
  budget maths are required.
- Exact animation curves and the empty-state copy (follow the tone: short and friendly).
- Service-worker update strategy. New versions should apply on the next launch, with a
  small "Updated" toast.
