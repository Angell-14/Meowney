import type { ComponentChildren } from 'preact';

export type TagTone = 'ink' | 'blue' | 'coral' | 'gold';
const TONE: Record<TagTone, string> = { ink: '#152B52', blue: '#3B7BFF', coral: '#E05656', gold: '#B98500' };
const THREAD: Record<TagTone, string> = { ink: '#9FAEC4', blue: '#3B7BFF', coral: '#FF8A8A', gold: '#E0A800' };
export const tagThread = (t: TagTone) => THREAD[t];

/**
 * A chunky white price tag (2px edge, solid bottom edge), the same language as the app's buttons.
 * A loop on its left edge (x, y + h/2) or under it (loopAt, y + h + 4) is where a thread ties on.
 */
export function Tag({ x, y, w, h = 54, big, small, tone = 'ink', loop = 'left', loopAt, bigSize = 26, children }: {
  x: number; y: number; w: number; h?: number; big?: string; small?: string; tone?: TagTone; loop?: 'left' | 'bottom' | false; loopAt?: number; bigSize?: number; children?: ComponentChildren;
}) {
  const cx = x + w / 2;
  return (
    <g>
      <rect x={x} y={y + 4} width={w} height={h} rx="13" fill="#DCE3EE" />
      <rect x={x} y={y} width={w} height={h} rx="13" fill="#fff" stroke="#E3E8F0" stroke-width="2" />
      {loop === 'left' && <circle cx={x} cy={y + h / 2} r="5" fill="#fff" stroke={THREAD[tone]} stroke-width="2.6" />}
      {loop === 'bottom' && <circle cx={loopAt ?? x + w / 2} cy={y + h + 4} r="5" fill="#fff" stroke={THREAD[tone]} stroke-width="2.6" />}
      {big !== undefined && (
        <text x={cx} y={y + (small ? h * 0.52 : h * 0.64)} text-anchor="middle" font-family="Fredoka, Nunito, system-ui" font-weight="700" font-size={bigSize} fill={TONE[tone]}>{big}</text>
      )}
      {small && <text x={cx} y={y + h * 0.82} text-anchor="middle" font-family="Nunito, system-ui" font-weight="800" font-size="11" fill="#9AA8BF">{small}</text>}
      {children}
    </g>
  );
}
