import type { DayStatus } from '../budget/engine';
import { weekdayShort } from '../dates';

const LONG: Record<string, string> = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
const SAY: Record<DayStatus['state'], string> = { ok: 'within budget', bad: 'over budget', now: 'in progress', fut: 'to come', out: 'outside this pay period' };
const BLUE = '#3B7BFF', BLUE_D = '#2558D6';

function knit(x: number, y: number, cols: number, dark: string) {
  const out = [];
  for (let row = 0; row < 4; row++) for (let c = 0; c < cols; c++) {
    const vx = x + 5 + c * 9, vy = y + 6 + row * 9;
    out.push(<path key={`${row}-${c}`} d={`M${vx} ${vy} l3.5 5 l3.5 -5`} fill="none" stroke={dark} stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".6" />);
  }
  return out;
}

/** "This week's scarf": one knitted stripe per day, Mon–Sun. */
export function Scarf({ days }: { days: DayStatus[] }) {
  const W = 46, H = 40, x0 = 34, y0 = 8;
  const label = days.map((d) => `${d.state === 'now' ? 'Today' : LONG[weekdayShort(d.date)]} ${SAY[d.state]}`).join(', ');
  return (
    <svg class="scarf" viewBox="0 -10 390 84" width="100%" role="img" aria-label={label}>
      <defs><clipPath id="scarfclip"><rect x={x0} y={y0} width={7 * W} height={H} rx="7" /><rect x="0" y={y0 + H} width="390" height="40" /><rect x="0" y="-20" width="390" height={y0 + 20} /><rect x="0" y="0" width={x0} height="80" /><rect x={x0 + 7 * W} y="0" width="60" height="80" /></clipPath></defs>
      <ellipse cx="195" cy={y0 + H + 6} rx="170" ry="5" fill="#1B3A7A" opacity=".06" />
      <g clip-path="url(#scarfclip)">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <path d={`M${x0} ${y0 + 5 + i * 6} q-7 1 -13 -1`} fill="none" stroke={BLUE} stroke-width="2.6" stroke-linecap="round" />
            <path d={`M${x0 + 7 * W} ${y0 + 5 + i * 6} q7 1 13 -1`} fill="none" stroke="#D5DEEA" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="2 4" />
          </g>
        ))}
        {days.map((d, i) => {
          const x = x0 + i * W;
          const isToday = d.state === 'now';
          let body;
          if (d.state === 'ok' || d.state === 'bad') {
            const [col, dark] = d.state === 'ok' ? [BLUE, BLUE_D] : ['#FF8A8A', '#E05656'];
            body = <><rect x={x} y={y0} width={W + 0.5} height={H} fill={col} />{knit(x, y0, 5, dark)}</>;
          } else if (isToday) {
            const frac = d.allowance > 0 ? Math.min(1, Math.max(0.12, d.spent / d.allowance)) : 0.12;
            const kw = W * frac;
            const over = d.spent > d.allowance;
            body = (
              <>
                <rect x={x + 0.75} y={y0 + 0.75} width={W - 1.5} height={H - 1.5} rx="3" fill="#fff" stroke="#BFD3F7" stroke-width="1.5" stroke-dasharray="4 3" />
                <rect x={x} y={y0} width={kw} height={H} fill={over ? '#FF8A8A' : BLUE} />
                {knit(x, y0, Math.max(1, Math.floor(kw / 9)), over ? '#E05656' : BLUE_D)}
                <line x1={x + kw - 8} y1={y0 - 14} x2={x + kw + 10} y2={y0 + H + 10} stroke="#C7B08E" stroke-width="3" stroke-linecap="round" />
                <circle cx={x + kw - 8} cy={y0 - 14} r="4.2" fill="#FF9A6B" />
                <line x1={x + kw + 14} y1={y0 - 14} x2={x + kw - 6} y2={y0 + H + 10} stroke="#C7B08E" stroke-width="3" stroke-linecap="round" />
                <circle cx={x + kw + 14} cy={y0 - 14} r="4.2" fill="#FF9A6B" />
              </>
            );
          } else if (d.state === 'fut') {
            body = <rect x={x + 1.5} y={y0 + 1.5} width={W - 3} height={H - 3} rx="3" fill="none" stroke="#D5DEEA" stroke-width="1.5" stroke-dasharray="4 3" />;
          } else {
            body = <rect x={x + 1.5} y={y0 + 1.5} width={W - 3} height={H - 3} rx="3" fill="#F7F9FC" />;
          }
          return (
            <g key={d.date} data-state={d.state}>
              {body}
              <text x={x + W / 2} y={y0 + H + 21} text-anchor="middle" font-family="Nunito, system-ui" font-weight="800" font-size="11" fill={isToday ? BLUE : '#A9B5C8'}>{isToday ? 'Today' : weekdayShort(d.date)}</text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
