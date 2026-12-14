import { useEffect, useRef, useState } from 'preact/hooks';
import { useStore } from '../app/store';
import { go } from '../app/router';
import { openEntrySheet, openCategorySheet } from '../sheets/open';
import { Icon } from '../art/Icon';
import { Yarn, ballRadius } from '../art/Yarn';
import { Tag, tagThread } from '../art/Tag';
import { Patchy } from '../art/Patchy';
import { KnotPath } from '../art/KnotPath';
import { Basket } from '../art/Basket';
import { formatINR } from '../money';
import { formatDayLong, greeting } from '../dates';
import type { Summary } from '../budget/engine';
import { InstallTipHost } from './InstallTip';
import { CelebrateHost } from './Celebrate';
import './home.css';

const inr = (p: number) => formatINR(p, { rupees: true });
const inrUp = (p: number) => inr(Math.ceil(p / 100) * 100);

function bubbleText(s: Summary, morning: boolean) {
  if (s.isLate) return <>Salary late? Your budget is stretched to today.</>;
  if (s.leftToday < 0) return <>It's ok, tomorrow adjusts</>;
  if (s.mood === 'party') return s.streak === 7 ? <>A whole week on budget! Woohoo!</> : <>Payday! A brand-new ball of yarn!</>;
  if (s.changeFromYesterday >= 100) return <>Spent less, <b>+{inr(s.changeFromYesterday)}</b> today!</>;
  if (morning && s.spentToday === 0) return <>Fresh ball today!</>;
  return <>Purr-fect day!</>;
}

function Stats({ s }: { s: Summary }) {
  const over = s.week.left < 0;
  return (
    <div class="stats">
      <div class="st" aria-label={`${s.streak}-day streak`}><Icon name="flame" /><b class={s.streak > 0 ? 'flame' : 'zero'}>{s.streak}</b></div>
      <div class="st">
        <Icon name="ui-cal" />
        {s.isLate ? <span class="late">Salary expected any day</span> : <><b>{s.daysToPayday}</b><span>{s.daysToPayday === 1 ? 'day to payday' : 'days to payday'}</span></>}
      </div>
      <div class="st">
        <svg viewBox="0 0 30 30" aria-hidden="true"><Yarn cx={15} cy={15} r={11} color={over ? 'coral' : 'blue'} loose={false} /></svg>
        <b class={over ? 'over' : ''}>{over ? inrUp(-s.week.left) : inr(s.week.left)}</b><span>{over ? 'over this week' : 'this week'}</span>
      </div>
    </div>
  );
}

const R_MAX = 74;
function Hero({ s, morning, hop }: { s: Summary; morning: boolean; hop: boolean }) {
  const frac = s.allowance > 0 ? s.leftToday / s.allowance : 0;
  const r = ballRadius(frac, 26, R_MAX);
  const cx = 282, floor = 240, cy = floor - r;
  const spentFrac = s.allowance > 0 ? Math.min(1, s.spentToday / s.allowance) : s.spentToday > 0 ? 1 : 0;
  const over = s.leftToday < 0;
  const big = over ? inrUp(-s.leftToday) : inr(s.leftToday);
  const small = over ? 'over today' : `left today · of ${inr(s.allowance)}`;
  // Patchy's bubble owns the top-left; the tag hangs top-right above the ball, so they never overlap.
  const lx = cx + r * 1.06, ly = cy - r * 0.9;          // tip of the ball's loose end
  const tagW = 122, tagH = 56, tagX = 254, tagY = Math.max(6, cy - r - 66);
  const loopX = tagX + tagW * 0.74, loopY = tagY + tagH + 4;  // tied under the tag, right above the loose end
  const tone = over ? 'coral' : 'ink';
  return (
    <div class="hero-wrap">
      <svg class="hero" viewBox="0 0 390 270" width="100%" role="img" aria-label={`${big} ${small}`}>
        <ellipse cx="196" cy={floor + 4} rx="182" ry="22" fill="#F1F6FF" />
        <ellipse cx="196" cy={floor + 4} rx="160" ry="15" fill="none" stroke="#DCE8FF" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round" />
        <path
          d={`M${Math.round(cx - r * 0.7)} ${floor - 6} C ${Math.round(cx - r - 20)} ${floor + 14}, 190 ${floor + 16}, 150 ${floor + 10} S 70 ${floor - 2}, 40 ${floor + 14} S 8 ${floor + 24}, -6 ${floor + 18}`}
          pathLength={100} stroke-dasharray={`${(6 + 94 * spentFrac).toFixed(1)} 100`}
          fill="none" stroke={over ? '#FF8A8A' : '#3B7BFF'} stroke-width="3.4" stroke-linecap="round" class="thread"
        />
        <g class={`patchy${hop ? ' hop' : ''}`}>
          <g transform="translate(206 78) scale(-1 1)"><use href={`#cat-${s.mood}`} width="164" height="182" /></g>
        </g>
        <g class="ball" style={{ transform: `scale(${(r / R_MAX).toFixed(3)})`, transformOrigin: `${cx}px ${floor}px` }}>
          <Yarn cx={cx} cy={floor - R_MAX} r={R_MAX} color={over ? 'coral' : 'blue'} />
        </g>
        <path d={`M${lx.toFixed(1)} ${(ly + r * 0.2).toFixed(1)} Q${(lx + 16).toFixed(1)} ${((ly + r * 0.2 + loopY) / 2).toFixed(1)} ${loopX.toFixed(1)} ${loopY.toFixed(1)}`} fill="none" stroke={tagThread(over ? 'coral' : 'blue')} stroke-width="3" stroke-linecap="round" />
        <g class="swing" style={{ transformOrigin: `${loopX}px ${loopY}px` }}>
          <Tag x={tagX} y={tagY} w={tagW} h={tagH} big={big} small={small} tone={tone} loop="bottom" loopAt={loopX} bigSize={big.length > 7 ? 24 : 28} />
        </g>
      </svg>
      <div class="bubble talk" aria-live="polite">{bubbleText(s, morning)}</div>
    </div>
  );
}

export function Home() {
  const store = useStore();
  const s = store.summary.value;
  const now = store.now();
  const hello = greeting(now);
  const today = store.today.value;
  // Patchy hops when you log something for today.
  const [hop, setHop] = useState(false);
  const lastSpent = useRef<number | null>(null);
  useEffect(() => {
    if (!s) return;
    if (lastSpent.current !== null && s.spentToday > lastSpent.current) {
      setHop(true);
      const t = setTimeout(() => setHop(false), 700);
      lastSpent.current = s.spentToday;
      return () => clearTimeout(t);
    }
    lastSpent.current = s.spentToday;
  }, [s?.spentToday]);

  if (!s) {
    return (
      <div class="home pad">
        <div class="greet"><span class="t2">{hello}</span><span class="t1">{formatDayLong(today)}</span></div>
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
  const weekOver = s.week.left < 0;
  return (
    <div class="home">
      <div class="pad">
        <Stats s={s} />
        <div class="greet"><span class="t2">{hello}</span><span class="t1">{formatDayLong(today)}</span></div>
      </div>
      <InstallTipHost />
      <Hero s={s} morning={hello === 'Good morning'} hop={hop} />
      <div class="pad">
        <div class="sec8">
          <h2>This week</h2>
          <span class={`pill ${weekOver ? 'bad' : 'ok'}`}>{weekOver ? `${inrUp(-s.week.left)} over` : `${inr(s.week.left)} left`}</span>
        </div>
      </div>
      <KnotPath days={s.week.days} firstUse={store.data.value.settings.firstUseDate} />
      <div class="pad">
        <div class="sec8"><h2>Budget basket</h2><a class="pill" href="#/budgets">All budgets</a></div>
      </div>
      <Basket items={s.categories} onPick={pick} />
      <CelebrateHost s={s} />
    </div>
  );
}
