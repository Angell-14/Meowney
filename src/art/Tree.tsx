import { Yarn } from './Yarn';
import type { Wool } from './colors';
import { Tag } from './Tag';
import { formatINR } from '../money';

type Part = 'fixed' | 'savings' | 'toSpend';
/** Salary as a big gold ball that splits along three threads into fixed costs, savings and money to spend. */
export function Tree({ salary, fixed, savings, toSpend, onPick }: { salary: number; fixed: number; savings: number; toSpend: number; onPick?: (p: Part) => void }) {
  const kids: Array<[Part, number, number, Wool, number, string]> = [
    ['fixed', 70, 184, 'lilac', fixed, 'Fixed costs'], ['savings', 195, 190, 'mint', savings, 'Savings'], ['toSpend', 320, 176, 'blue', toSpend, 'To spend'],
  ];
  const rOf = (v: number) => 14 + 30 * Math.sqrt(Math.max(0, v) / Math.max(1, salary));
  const thread: Record<Part, string> = { fixed: '#9B83FF', savings: '#33B877', toSpend: '#3B7BFF' };
  const sal = formatINR(salary, { wholeNoDecimals: true });
  const aria = `Your salary ${sal} splits into fixed costs ${formatINR(fixed, { wholeNoDecimals: true })}, savings ${formatINR(savings, { wholeNoDecimals: true })} and ${formatINR(toSpend, { wholeNoDecimals: true })} to spend`;
  return (
    <svg class="tree" viewBox="0 0 390 262" width="100%" role="img" aria-label={aria}>
      {kids.map(([k, x, y, , v]) => <path key={k} d={`M195 102 C 195 130, ${x} 120, ${x} ${y - rOf(v)}`} fill="none" stroke={thread[k]} stroke-width="3" stroke-linecap="round" />)}
      <Yarn cx={195} cy={62} r={46} color="gold" loose={false} />
      {kids.map(([k, x, y, col, v, name]) => {
        const r = rOf(v);
        return (
          <g key={`b-${k}`} onClick={() => onPick?.(k)} style={onPick ? { cursor: 'pointer' } : undefined}>
            <Yarn cx={x} cy={y} r={r} color={col} loose={false} />
            <text x={x} y={Math.round(y + r + 22)} text-anchor="middle" font-family="Fredoka, Nunito, system-ui" font-weight="600" font-size="17" fill="#152B52">{formatINR(v, { wholeNoDecimals: true })}</text>
            <text x={x} y={Math.round(y + r + 37)} text-anchor="middle" font-family="Nunito, system-ui" font-weight="800" font-size="11.5" fill="#9AA8BF">{name}</text>
          </g>
        );
      })}
      <path d="M234 46 Q 246 40 250 49" fill="none" stroke="#E0A800" stroke-width="3" stroke-linecap="round" />
      <Tag x={250} y={22} w={110} h={54} big={sal} small="your salary" tone="gold" bigSize={sal.length > 8 ? 20 : 24} />
    </svg>
  );
}
