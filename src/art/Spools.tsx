import type { DayStatus } from '../budget/engine';
import { weekdayShort } from '../dates';
import { formatINR } from '../money';

const LONG: Record<string, string> = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };

/** Thread spools: one per day; thread thickness = spending, coral when over, bare reel for days to come. */
export function Spools({ days, labels }: { days: DayStatus[]; labels?: string[] }) {
  const max = Math.max(1, ...days.map((d) => d.spent));
  const top = 14, bot = 92;
  const aria = days.map((d, i) => `${labels?.[i] ?? LONG[weekdayShort(d.date)]} ${d.state === 'fut' || d.state === 'out' ? 'to come' : formatINR(d.spent, { wholeNoDecimals: true })}${d.state === 'bad' ? ', over' : ''}`).join('; ');
  return (
    <svg class="spools" viewBox="0 0 350 112" width="100%" role="img" aria-label={aria}>
      {days.map((d, i) => {
        const x = 28 + i * 50;
        const empty = d.state === 'fut' || d.state === 'out' || d.spent === 0;
        const [col, dk] = d.state === 'bad' ? ['#FF8A8A', '#E05656'] : ['#3B7BFF', '#2558D6'];
        const half = 6 + Math.min(1, d.spent / max) * 11;
        const lines = [];
        if (!empty) for (let yy = top + 10; yy < bot - 6; yy += 5) lines.push(<path key={yy} d={`M${x - half + 2} ${yy} Q${x} ${yy + 2.5} ${x + half - 2} ${yy}`} fill="none" stroke={dk} stroke-width="1" opacity=".45" />);
        const lab = labels?.[i] ?? (d.state === 'now' ? 'Today' : weekdayShort(d.date));
        const valCol = d.state === 'bad' ? '#E5352B' : d.state === 'now' ? '#3B7BFF' : '#5B6E8E';
        return (
          <g key={d.date + i} data-state={d.state}>
            <rect x={x - 6} y={top + 6} width="12" height={bot - top - 12} fill="#F1E2C9" />
            {!empty && <><rect x={x - half} y={top + 6} width={2 * half} height={bot - top - 12} rx="6" fill={col} />{lines}<path d={`M${x - half + 4} ${top + 10} V${bot - 10}`} stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round" /></>}
            <rect x={x - 19} y={top} width="38" height="8" rx="4" fill="#E2C08F" stroke="#C99D6B" stroke-width="1.2" />
            <rect x={x - 19} y={bot - 8} width="38" height="8" rx="4" fill="#E2C08F" stroke="#C99D6B" stroke-width="1.2" />
            {!(d.state === 'fut' || d.state === 'out') && <text x={x} y={top - 5} text-anchor="middle" font-family="Fredoka, Nunito, system-ui" font-weight="600" font-size="11.5" fill={valCol}>{formatINR(d.spent, { wholeNoDecimals: true })}</text>}
            <text x={x} y={bot + 16} text-anchor="middle" font-family="Nunito, system-ui" font-weight="800" font-size="11" fill={d.state === 'now' ? '#3B7BFF' : '#A9B5C8'}>{lab}</text>
          </g>
        );
      })}
    </svg>
  );
}
