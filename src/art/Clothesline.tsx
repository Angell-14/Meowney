import { formatINR } from '../money';

export interface Bill { dayLabel: string; icons: string[]; total: number }
const sag = (x: number) => 18 + 12 * Math.sin((Math.PI * (x - 10)) / 370);

/** "Bills on the line": white tags pegged on a clothesline, one per due date (max four, then "+N more"). */
export function Clothesline({ bills }: { bills: Bill[] }) {
  const shown = bills.slice(0, 4);
  const more = bills.length - shown.length;
  let d = 'M10 18';
  for (let x = 14; x < 384; x += 4) d += ` L${x} ${sag(x).toFixed(1)}`;
  const aria = bills.map((b) => `${b.dayLabel}: ${formatINR(b.total, { wholeNoDecimals: true })}`).join(', ');
  return (
    <svg class="line" viewBox="0 0 390 104" width="100%" role="img" aria-label={aria ? `Bills by due date — ${aria}` : 'No bills yet'}>
      <path d={d} fill="none" stroke="#C9D3E2" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="10" cy="18" r="4" fill="#C9D3E2" /><circle cx="380" cy="18" r="4" fill="#C9D3E2" />
      {shown.map((b, i) => {
        const x = 58 + i * 92, y = sag(x);
        const icons = b.icons.slice(0, 3);
        const w = Math.max(62, 14 + 19 * icons.length);
        const rot = [-4, 3, -3, 4][i];
        return (
          <g key={i} transform={`rotate(${rot} ${x} ${y})`}>
            <rect x={x - w / 2} y={y + 12} width={w} height="62" rx="11" fill="#DCE3EE" />
            <rect x={x - w / 2} y={y + 8} width={w} height="62" rx="11" fill="#fff" stroke="#E3E8F0" stroke-width="2" />
            <text x={x} y={y + 25} text-anchor="middle" font-family="Nunito, system-ui" font-weight="800" font-size="10.5" fill="#3B7BFF">{b.dayLabel}</text>
            {icons.map((ic, k) => <use key={k} href={`#ic-${ic}`} x={x - icons.length * 9.5 + k * 19} y={y + 29} width="18" height="18" />)}
            <text x={x} y={y + 64} text-anchor="middle" font-family="Fredoka, Nunito, system-ui" font-weight="700" font-size="14" fill="#152B52">{formatINR(b.total, { wholeNoDecimals: true })}</text>
            <rect x={x - 4} y={y - 5} width="8" height="18" rx="3" fill="#FFC93C" stroke="#E0A800" stroke-width="1.2" />
          </g>
        );
      })}
      {more > 0 && <text x="384" y="96" text-anchor="end" font-family="Nunito, system-ui" font-weight="800" font-size="11" fill="#9AA8BF">+{more} more</text>}
    </svg>
  );
}
