import type { CategoryStatus } from '../budget/engine';
import { Yarn, ballRadius } from './Yarn';

import { formatINR } from '../money';

const BODY = 'M16 88 H374 L358 152 Q356 160 348 160 H42 Q34 160 32 152Z';
const warnFor = (s: CategoryStatus['status']) => (s === 'over' ? 'used up' : s === 'careful' ? 'nearly gone!' : '');

/**
 * Budget basket: four yarn balls, budgeted categories first; size = share of this week's budget left.
 * A category without a budget sits as a whole ball with a "set budget" tag.
 */
export function Basket({ items, onPick }: { items: CategoryStatus[]; onPick?: (id: string) => void }) {
  const shown = [...items.filter((i) => i.status !== 'none'), ...items.filter((i) => i.status === 'none')].slice(0, 4);
  const n = shown.length;
  const xs = n === 4 ? [64, 150, 238, 324] : shown.map((_, i) => 195 + (i - (n - 1) / 2) * 90);
  const label = shown.map((i) => i.status === 'none' ? `${i.category.name}, no budget yet` : `${i.category.name} ${formatINR(Math.max(0, i.leftWeek), { rupees: true })} left this week${warnFor(i.status) ? `, ${warnFor(i.status)}` : ''}`).join('; ');
  const weave = [];
  for (let row = 0, y = 92; y < 160; row++, y += 12) for (let x = -14 + (row % 2 ? 0 : 14); x < 390; x += 28) weave.push(<rect key={`${x}-${y}`} x={x} y={y} width="24" height="9" rx="4.5" fill="#F3D9B5" stroke="#D4A974" stroke-width="1" />);
  return (
    <svg class="basket" viewBox="0 0 390 202" width="100%" role="img" aria-label={label}>
      {shown.map((it, k) => {
        const r = it.status === 'none' ? 34 : ballRadius(it.weeklyBudget > 0 ? it.leftWeek / it.weeklyBudget : 0, 16, 42);
        return <g key={it.category.id} style={{ cursor: 'pointer' }} onClick={() => onPick?.(it.category.id)}><Yarn cx={xs[k]} cy={96 - r * 0.62} r={r} color={it.category.color} loose={false} /></g>;
      })}
      <defs><clipPath id="bk"><path d={BODY} /></clipPath></defs>
      <path d={BODY} fill="#E9C79B" />
      <g clip-path="url(#bk)">{weave}</g>
      <path d={BODY} fill="none" stroke="#C99D6B" stroke-width="2" stroke-linejoin="round" />
      <rect x="8" y="80" width="374" height="13" rx="6.5" fill="#D9AF7E" stroke="#C99D6B" stroke-width="1.5" />
      {shown.map((it, k) => {
        const x = xs[k];
        const none = it.status === 'none';
        const amt = formatINR(Math.max(0, it.leftWeek), { rupees: true });
        const warn = warnFor(it.status);
        return (
          <g key={`t-${it.category.id}`} style={{ cursor: 'pointer' }} onClick={() => onPick?.(it.category.id)}>
            <g transform={`rotate(${k % 2 ? -3 : 3} ${x} 104)`}>
              <path d={`M${x} 92 v8`} stroke="#C9D3E2" stroke-width="2" />
              <rect x={x - 34} y="103" width="68" height="30" rx="9" fill="#DCE3EE" />
              <rect x={x - 34} y="100" width="68" height="30" rx="9" fill="#fff" stroke="#E3E8F0" stroke-width="2" />
              {none ? (
                <text x={x} y="119.5" text-anchor="middle" font-family="Fredoka, Nunito, system-ui" font-weight="700" font-size="12.5" fill="#3B7BFF">+ set budget</text>
              ) : (
                <>
                  <use href={`#ic-${it.category.icon}`} x={x - 29} y="106" width="17" height="17" />
                  <text x={x + 10} y="120" text-anchor="middle" font-family="Fredoka, Nunito, system-ui" font-weight="700" font-size={amt.length < 6 ? 14 : 12.5} fill={it.status === 'over' ? '#E05656' : '#152B52'}>{amt}</text>
                </>
              )}
            </g>
            <text x={x} y="182" text-anchor="middle" font-family="Fredoka, Nunito, system-ui" font-weight="600" font-size="13.5" fill="#152B52">{it.category.name}</text>
            {warn && <text x={x} y="197" text-anchor="middle" font-family="Nunito, system-ui" font-weight="800" font-size="10.5" fill="#B77900">{warn}</text>}
          </g>
        );
      })}
    </svg>
  );
}
