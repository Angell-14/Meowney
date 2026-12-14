import { KRAFT, KRAFT_D, INK, INK_2 } from './colors';

/** Luggage-style kraft tag with handwritten amount (SVG group). Hole on the left at (x, y+23). */
export function KraftTag({ x, y, rot = 0, big, small, w = 112 }: { x: number; y: number; rot?: number; big: string; small?: string; w?: number }) {
  return (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <path d={`M${x} ${y} h${w} q4 0 4 4 v38 q0 4 -4 4 h-${w} l-12 -23z`} fill={KRAFT} stroke={KRAFT_D} stroke-width="1.3" stroke-linejoin="round" />
      <circle cx={x + 1} cy={y + 23} r="3.2" fill="#fff" stroke={KRAFT_D} />
      <text x={x + w / 2 + 6} y={y + (small ? 28 : 32)} text-anchor="middle" font-family="Caveat, Nunito, cursive" font-weight="700" font-size="31" fill={INK}>{big}</text>
      {small && <text x={x + w / 2 + 6} y={y + 41} text-anchor="middle" font-family="Caveat, Nunito, cursive" font-weight="600" font-size="13" fill={INK_2}>{small}</text>}
    </g>
  );
}
