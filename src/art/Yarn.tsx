import { useId } from 'preact/hooks';
import { YARN, type Wool } from './colors';

export function ballRadius(frac: number, min: number, max: number): number {
  const f = Number.isFinite(frac) ? Math.min(1, Math.max(0, frac)) : 0;
  return min + (max - min) * Math.sqrt(f);
}

const BANDS: Array<[number, number, number]> = [[-32, -0.5, 0.5], [-32, 0.12, 0.42], [58, -0.28, 0.55], [58, 0.4, 0.4], [-82, -0.05, 0.62], [14, 0.62, 0.3]];
const f1 = (n: number) => Math.round(n * 10) / 10;

/** Ball of wool (port of design/tools/yarn.py): wrapped strand bands with occlusion, shade, outline, loose end. */
export function Yarn({ cx, cy, r, color, loose = true }: { cx: number; cy: number; r: number; color: Wool; loose?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const { c, d, l } = YARN[color];
  const sw = Math.max(1.1, r * 0.032);
  const arc = (o: number, b: number) => `M${f1(cx - 1.25 * r)} ${f1(cy + o)} Q${f1(cx)} ${f1(cy + o - b)} ${f1(cx + 1.25 * r)} ${f1(cy + o)}`;
  return (
    <g data-yarn>
      <clipPath id={`y${id}`}><circle cx={cx} cy={cy} r={r} /></clipPath>
      <ellipse cx={cx} cy={f1(cy + r * 0.98)} rx={f1(r * 0.9)} ry={f1(r * 0.14)} fill="#1B3A7A" opacity=".10" />
      <circle cx={cx} cy={cy} r={r} fill={c} />
      <g clip-path={`url(#y${id})`}>
        {BANDS.map(([ang, off, bend], i) => {
          const o = off * r, b = bend * r, tr = `rotate(${ang} ${cx} ${cy})`;
          return (
            <g key={i} transform={tr}>
              <path d={arc(o, b)} fill="none" stroke={c} stroke-width={f1(r * 0.36)} />
              {[-0.12, -0.04, 0.04, 0.12].map((k) => <path key={k} d={arc(o + k * r, b)} fill="none" stroke={l} stroke-width={f1(sw)} stroke-linecap="round" opacity=".9" />)}
              <path d={arc(o + 0.17 * r, b)} fill="none" stroke={d} stroke-width={f1(Math.max(1, r * 0.03))} opacity=".45" />
            </g>
          );
        })}
        <circle cx={f1(cx + r * 0.42)} cy={f1(cy + r * 0.5)} r={f1(r * 0.95)} fill={d} opacity=".16" />
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={d} stroke-width={f1(Math.max(1.6, r * 0.035))} />
      {loose && (
        <path
          d={`M${f1(cx + r * 0.62)} ${f1(cy - r * 0.78)} q${f1(r * 0.25)} ${f1(-r * 0.25)} ${f1(r * 0.42)} ${f1(-r * 0.12)} q${f1(r * 0.12)} ${f1(r * 0.1)} ${f1(r * 0.02)} ${f1(r * 0.22)}`}
          fill="none" stroke={c} stroke-width={f1(Math.max(2.2, r * 0.06))} stroke-linecap="round"
        />
      )}
    </g>
  );
}
