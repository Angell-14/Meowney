import type { DayStatus } from '../budget/engine';
import type { DayKey } from '../dates';
import { weekdayShort } from '../dates';
import { Yarn } from './Yarn';

const LONG: Record<string, string> = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
type KnotState = DayStatus['state'] | 'pre';
const SAY: Record<KnotState, string> = { ok: 'within budget', bad: 'over budget', now: 'today', fut: 'to come', out: 'outside this pay period', pre: 'before you started' };
const BLUE = '#3B7BFF', BLUE_D = '#2558D6', GREY = '#E5EAF2', GREY_D = '#CBD3E0';

/** "This week": one knot per day on a wavy path, like a lesson path. Done days are yarn knots with ✓ or !. */
export function KnotPath({ days, firstUse }: { days: DayStatus[]; firstUse?: DayKey | null }) {
  // Inside the 20pt screen margins: today's glow (r 30) at either end still ends at 20 / 370.
  const xs = days.map((_, i) => Math.round(50 + (i * 290) / 6));
  const ys = days.map((_, i) => 44 + 14 * Math.sin(i * 1.1));
  const states: KnotState[] = days.map((d) => (firstUse && d.date < firstUse && (d.state === 'ok' || d.state === 'bad') ? 'pre' : d.state));
  const seg = (to: number) => `M${xs[0]} ${ys[0].toFixed(1)} ` + xs.slice(1, to + 1).map((x, k) => {
    const i = k + 1;
    return `S ${((x + xs[i - 1]) / 2).toFixed(1)} ${(ys[i] + (i % 2 ? 8 : -8)).toFixed(1)} ${x} ${ys[i].toFixed(1)}`;
  }).join(' ');
  const nowIdx = states.indexOf('now');
  const doneTo = nowIdx >= 0 ? nowIdx : states.filter((s) => s === 'ok' || s === 'bad' || s === 'pre').length - 1;
  const label = days.map((d, i) => `${states[i] === 'now' ? 'Today' : LONG[weekdayShort(d.date)]} ${SAY[states[i]]}`).join(', ');
  return (
    <svg class="knots" viewBox="0 -24 390 134" width="100%" role="img" aria-label={label}>
      <path d={seg(6)} fill="none" stroke="#D6E4FF" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9" />
      {doneTo > 0 && <path d={seg(doneTo)} fill="none" stroke={BLUE} stroke-width="4" stroke-linecap="round" />}
      {days.map((d, i) => {
        const x = xs[i], y = ys[i], st = states[i];
        const name = weekdayShort(d.date);
        let knot;
        if (st === 'fut' || st === 'out' || st === 'pre') {
          knot = (
            <>
              <circle cx={x} cy={y + 4} r="19" fill={GREY_D} />
              <circle cx={x} cy={y} r="19" fill={st === 'pre' ? '#EEF1F6' : GREY} />
              <text x={x} y={y + 6} text-anchor="middle" font-family="Fredoka, Nunito, system-ui" font-weight="600" font-size="16" fill="#A9B5C8">{name[0]}</text>
            </>
          );
        } else if (st === 'now') {
          knot = (
            <>
              <circle class="knot-glow" cx={x} cy={y} r="28" fill="none" stroke={BLUE} stroke-width="3" opacity=".25" />
              <Yarn cx={x} cy={y} r={24} color="blue" loose={false} />
              <g transform={`translate(${x - 26} ${(y - 62).toFixed(1)})`}>
                <rect width="52" height="24" rx="8" fill={BLUE} /><path d="M20 23 l6 7 l6 -7z" fill={BLUE} />
                <text x="26" y="17" text-anchor="middle" font-family="Fredoka, Nunito, system-ui" font-weight="600" font-size="13" fill="#fff">Today</text>
              </g>
            </>
          );
        } else {
          const bad = st === 'bad';
          knot = (
            <>
              <Yarn cx={x} cy={y} r={19} color={bad ? 'coral' : 'blue'} loose={false} />
              <g transform={`translate(${x} ${y.toFixed(1)})`}>
                <circle r="9.5" fill={bad ? '#E05656' : BLUE_D} />
                {bad
                  ? <><path d="M0 -6v6" stroke="#fff" stroke-width="3.4" stroke-linecap="round" /><circle cy="6" r="2" fill="#fff" /></>
                  : <path d="m-6 0 4 4 8-8" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />}
              </g>
            </>
          );
        }
        return (
          <g key={d.date} data-state={st}>
            {knot}
            <text x={x} y={(y + 44).toFixed(1)} text-anchor="middle" font-family="Nunito, system-ui" font-weight="800" font-size="11" fill={st === 'now' ? '#152B52' : '#A9B5C8'}>{name}</text>
          </g>
        );
      })}
    </svg>
  );
}
