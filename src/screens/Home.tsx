import { useStore } from '../app/store';
import { go } from '../app/router';
import { openEntrySheet, openCategorySheet } from '../sheets/open';
import { Icon } from '../art/Icon';
import { Yarn, ballRadius } from '../art/Yarn';
import { KraftTag } from '../art/KraftTag';
import { Patchy } from '../art/Patchy';
import { Scarf } from '../art/Scarf';
import { Basket } from '../art/Basket';
import { formatINR } from '../money';
import { formatDayLong, greeting } from '../dates';
import type { Summary } from '../budget/engine';
import { InstallTipHost } from './InstallTip';
import './home.css';

const inr = (p: number) => formatINR(p, { rupees: true });

function bubbleText(s: Summary, morning: boolean): string {
  if (s.isLate) return 'Salary late? Your budget is stretched to today.';
  if (s.leftToday < 0) return "It's ok, tomorrow adjusts";
  if (s.mood === 'party') return s.streak === 7 ? 'A whole week on budget! Woohoo!' : 'Payday! A brand-new ball of yarn!';
  if (s.changeFromYesterday >= 100) return `Spent less, +${inr(s.changeFromYesterday)} today!`;
  if (morning && s.spentToday === 0) return 'Fresh ball today!';
  return 'Purr-fect day!';
}

function Hero({ s, morning }: { s: Summary; morning: boolean }) {
  const frac = s.allowance > 0 ? s.leftToday / s.allowance : 0;
  const r = ballRadius(frac, 26, 74);
  const cx = 282, floor = 240, cy = floor - r;
  const spentFrac = s.allowance > 0 ? Math.min(1, s.spentToday / s.allowance) : s.spentToday > 0 ? 1 : 0;
  const over = s.leftToday < 0;
  const big = over ? formatINR(-Math.floor(s.leftToday / 100) * 100, { wholeNoDecimals: true }) : inr(s.leftToday);
  const small = over ? 'over today' : `left today · of ${inr(s.allowance)}`;
  const lx = cx + r * 1.06, ly = cy - r * 0.9;
  const tagX = Math.min(cx - r - 14, 262), tagY = Math.max(8, cy - r - 66);
  return (
    <div class="hero-wrap">
      <svg class="hero" viewBox="0 0 390 270" width="100%" role="img" aria-label={`${big} ${small}`}>
        <ellipse cx="196" cy={floor + 4} rx="182" ry="22" fill="#F1F6FF" />
        <ellipse cx="196" cy={floor + 4} rx="160" ry="15" fill="none" stroke="#DCE8FF" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round" />
        <path
          d={`M${Math.round(cx - r * 0.7)} ${floor - 6} C ${Math.round(cx - r - 20)} ${floor + 14}, 190 ${floor + 16}, 150 ${floor + 10} S 70 ${floor - 2}, 40 ${floor + 14} S 8 ${floor + 24}, -6 ${floor + 18}`}
          pathLength={100} stroke-dasharray={`${(6 + 94 * spentFrac).toFixed(1)} 100`}
          fill="none" stroke={over ? '#FF8A8A' : '#3B7BFF'} stroke-width="3.4" stroke-linecap="round"
        />
        <g transform="translate(206 78) scale(-1 1)"><use href={`#cat-${s.mood}`} width="164" height="182" /></g>
        <Yarn cx={cx} cy={cy} r={r} color={over ? 'coral' : 'blue'} />
        <path d={`M${lx.toFixed(1)} ${(ly + r * 0.2).toFixed(1)} Q${(lx + 8).toFixed(1)} ${(ly - 18).toFixed(1)} ${tagX + 106} ${tagY + 46}`} fill="none" stroke="#B9956A" stroke-width="1.5" />
        <KraftTag x={tagX} y={tagY} rot={-6} big={big} small={small} />
      </svg>
      <div class="bubble say" aria-live="polite">{bubbleText(s, morning)}</div>
    </div>
  );
}

export function Home() {
  const store = useStore();
  const s = store.summary.value;
  const now = store.now();
  const hello = greeting(now);
  const today = store.today.value;

  if (!s) {
    return (
      <div class="home pad">
        <div class="h8"><div><div class="t1">{formatDayLong(today)}</div><div class="t2">{hello}</div></div></div>
        <div class="empty">
          <Patchy mood="happy" width={150} height={167} />
          <p>Hi! Tell me when your salary arrived, and I'll spread it over the days until the next one.</p>
          <button class="btn" onClick={() => openEntrySheet({ mode: 'income', salary: true })}>Log your salary</button>
        </div>
      </div>
    );
  }

  const pick = (id: string) => {
    const c = s.categories.find((x) => x.category.id === id);
    if (c && c.status === 'none') openCategorySheet(c.category); else go('budgets');
  };
  const header = s.isLate ? 'Salary expected any day' : s.daysToPayday === 0 ? 'Payday is near' : s.daysToPayday === 1 ? '1 day to payday' : `${s.daysToPayday} days to payday`;
  return (
    <div class="home">
      <div class="pad">
        <div class="h8">
          <div><div class="t1">{formatDayLong(today)} · {header}</div><div class="t2">{hello}</div></div>
          {s.streak > 0 && <div class="streak" aria-label={`${s.streak}-day streak`}><Icon name="flame" />{s.streak}</div>}
        </div>
      </div>
      <InstallTipHost />
      <Hero s={s} morning={hello === 'Good morning'} />
      <div class="pad">
        <div class="sec8" style={{ marginTop: '2px' }}>
          <h2>This week's scarf</h2>
          <span class="secs">{s.week.left >= 0 ? `${inr(s.week.left)} left` : `${inr(Math.ceil(-s.week.left / 100) * 100)} over`}</span>
        </div>
      </div>
      <Scarf days={s.week.days} />
      <div class="pad">
        <div class="sec8" style={{ marginTop: '14px' }}><h2>Budget basket</h2><a href="#/budgets">All budgets</a></div>
      </div>
      <Basket items={s.categories} onPick={pick} />
    </div>
  );
}
