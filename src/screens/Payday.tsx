import { useEffect, useState } from 'preact/hooks';
import { useStore } from '../app/store';
import { go } from '../app/router';
import { Yarn } from '../art/Yarn';
import { Icon } from '../art/Icon';
import { derivePeriods, leftoverOf } from '../budget/engine';
import { formatINR } from '../money';
import { formatDayLong } from '../dates';
import './payday.css';

const inr = (p: number) => formatINR(p, { rupees: true });
const CONFETTI: Array<[number, number, string, number]> = [[40, 80, '#FFC93C', 20], [338, 96, '#FF8FA3', -25], [64, 230, '#9B83FF', 35], [346, 246, '#22A861', -15], [300, 40, '#3B7BFF', 10], [20, 170, '#FF8A3D', -30]];

export function Payday() {
  const store = useStore();
  const s = store.summary.value;
  const d = store.data.value;
  const [choice, setChoice] = useState<'save' | 'carry'>(d.settings.leftoverDefault);
  useEffect(() => { if (!s) go('home'); }, [s]);
  if (!s) return null;

  const periods = derivePeriods(d.entries);
  const idx = periods.findIndex((p) => p.salary.id === s.period.salary.id);
  const prev = idx > 0 ? periods[idx - 1] : null;
  const leftover = prev ? leftoverOf(d, prev) : 0;
  const base = s.spendingMoney - s.carriedIn; // money for this period before any carry
  const total = leftover < 0 ? base + leftover : base + (choice === 'carry' ? leftover : 0);
  const spentBefore = s.periodSpent - s.spentToday;
  const daily = Math.max(0, Math.floor((total - spentBefore) / s.daysLeft));
  const boost = Math.floor(Math.max(0, leftover) / s.daysLeft);

  async function start() {
    if (prev && leftover >= 0) await store.chooseLeftover(s!.period.salary.id, choice);
    else if (prev) await store.chooseLeftover(s!.period.salary.id, 'carry', false);
    await store.saveSettings({ partyShownFor: store.today.value });
    go('home');
  }

  return (
    <div class="payday pad">
      <svg class="conf" viewBox="0 0 390 300" aria-hidden="true">
        {CONFETTI.map(([x, y, c, r], i) => <rect key={i} x={x} y={y} width="8" height="13" rx="3" fill={c} transform={`rotate(${r} ${x + 4} ${y + 6})`} />)}
        <circle cx="118" cy="96" r="4.5" fill="#3B7BFF" /><circle cx="286" cy="170" r="4.5" fill="#FFC93C" /><circle cx="366" cy="56" r="3.5" fill="#9B83FF" />
      </svg>
      <div class="pd-top"><div class="t1">{formatDayLong(s.period.start)}</div><h1>Payday!</h1></div>
      <svg class="pdscene" viewBox="0 0 390 230" width="100%" role="img" aria-label="Patchy celebrating next to a new ball of yarn with a bow">
        <ellipse cx="196" cy="216" rx="170" ry="16" fill="#F1F6FF" />
        <use href="#cat-party" x="20" y="44" width="160" height="178" />
        <g transform="translate(280 148)">
          <Yarn cx={0} cy={0} r={62} color="blue" loose={false} />
          <g transform="translate(0 -60)">
            <path d="M0 0 C -26 -26 -40 -6 -26 6 C -16 14 -6 6 0 0Z M0 0 C 26 -26 40 -6 26 6 C 16 14 6 6 0 0Z" fill="#FF8FA3" stroke="#E86A82" stroke-width="2" stroke-linejoin="round" />
            <circle r="7" fill="#FF8FA3" stroke="#E86A82" stroke-width="2" /><path d="M-4 6 L-12 26 M4 6 L12 26" stroke="#FF8FA3" stroke-width="5" stroke-linecap="round" />
          </g>
        </g>
      </svg>
      <div class="pdamt"><span>A brand-new ball of yarn arrived</span><b class="n">{inr(s.period.salary.amount)}</b></div>
      {prev && leftover > 0 && (
        <>
          <div class="pdq">You had <b>{inr(leftover)} left last month</b>. What should Patchy do with it?</div>
          <div class="pdch" role="radiogroup" aria-label="Last month's leftover">
            <button role="radio" aria-checked={choice === 'save'} aria-label="Save it, into savings" class={`o${choice === 'save' ? ' on' : ''}`} onClick={() => setChoice('save')}>
              <div class="r" style={{ background: '#E9F8F0' }}><Icon name="savings" />{choice === 'save' && <i />}</div><b>Save it</b><span>Into savings</span>
            </button>
            <button role="radio" aria-checked={choice === 'carry'} aria-label={`Spend it, +${inr(boost)} a day`} class={`o${choice === 'carry' ? ' on' : ''}`} onClick={() => setChoice('carry')}>
              <div class="r" style={{ background: '#FFF1E7' }}><Icon name="shopping" />{choice === 'carry' && <i />}</div><b>Spend it</b><span>+{inr(boost)} a day</span>
            </button>
          </div>
        </>
      )}
      {prev && leftover < 0 && <div class="pdq">Last month went {inr(-leftover).replace('−', '')} over. That comes out of this month.</div>}
      {!prev && <div class="pdq">Your first month with Patchy. Let's make this yarn last!</div>}
      <div class="pdnew">New daily budget <b class="n">{inr(daily)}</b> <span>for {s.daysLeft} days</span></div>
      <button class="btn" style={{ marginTop: '14px' }} onClick={start}>Start the new month</button>
    </div>
  );
}
