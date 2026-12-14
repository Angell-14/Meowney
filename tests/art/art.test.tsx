import { render } from '@testing-library/preact';
import { ballRadius } from '../../src/art/Yarn';
import { KnotPath } from '../../src/art/KnotPath';
import { Basket } from '../../src/art/Basket';
import { Spools } from '../../src/art/Spools';
import { Tree } from '../../src/art/Tree';
import { Clothesline } from '../../src/art/Clothesline';
import type { DayStatus, CategoryStatus } from '../../src/budget/engine';
import type { Category } from '../../src/db/schema';

const WEEK: DayStatus[] = [
  { date: '2026-12-14', state: 'ok', spent: 82000, allowance: 136321 },
  { date: '2026-12-15', state: 'ok', spent: 69000, allowance: 138790 },
  { date: '2026-12-16', state: 'bad', spent: 160000, allowance: 142114 },
  { date: '2026-12-17', state: 'now', spent: 31000, allowance: 141220 },
  { date: '2026-12-18', state: 'fut', spent: 0, allowance: 0 },
  { date: '2026-12-19', state: 'fut', spent: 0, allowance: 0 },
  { date: '2026-12-20', state: 'fut', spent: 0, allowance: 0 },
];
const cat = (id: string, name: string, color: Category['color']): Category => ({ id, name, icon: id, color, monthlyBudget: 100, order: 0, archived: false });
const CS = (c: Category, leftWeek: number, weeklyBudget = 300000, status: CategoryStatus['status'] = 'ok'): CategoryStatus =>
  ({ category: c, weeklyBudget, spentWeek: weeklyBudget - leftWeek, leftWeek, spentPeriod: 0, leftPeriod: 0, status });

test('ballRadius maps the share left onto a radius, clamped', () => {
  expect(ballRadius(0, 16, 42)).toBe(16);
  expect(ballRadius(1, 16, 42)).toBe(42);
  expect(ballRadius(2, 16, 42)).toBe(42);
});
test('Review Focus 2: a negative share never gives a smaller-than-minimum (or negative) radius', () => {
  expect(ballRadius(-0.4, 16, 42)).toBe(16);
  expect(ballRadius(NaN, 16, 42)).toBe(16);
});

test('KnotPath: the week as 7 knots on a path, the over day marked, today flagged', () => {
  const { container } = render(<KnotPath days={WEEK} />);
  const text = container.textContent!;
  for (const d of ['Mon', 'Tue', 'Wed', 'Thu', 'Today', 'Fri', 'Sat', 'Sun']) expect(text).toContain(d);
  expect(container.querySelectorAll('[data-state]').length).toBe(7);
  expect(container.querySelectorAll('[data-state="bad"]').length).toBe(1);
  expect(container.querySelector('svg')!.getAttribute('aria-label')).toMatch(/Wednesday over budget/);
});

test('KnotPath: days before you started are shown plain, not as wins', () => {
  const { container } = render(<KnotPath days={WEEK} firstUse="2026-12-16" />);
  expect(container.querySelectorAll('[data-state="pre"]').length).toBe(2);
  expect(container.querySelector('svg')!.getAttribute('aria-label')).toMatch(/Monday before you started/);
});

test('Basket: up to four budgeted categories as balls with their amount left', () => {
  const items = [
    CS(cat('groceries', 'Groceries', 'groceries'), 124000),
    CS(cat('eating', 'Eating out', 'eating'), 15000, 300000, 'careful'),
    CS(cat('transport', 'Transport', 'transport'), 42000),
    CS(cat('fun', 'Fun', 'fun'), 105000),
    CS(cat('gifts', 'Gifts', 'gifts'), 1000),
    { ...CS(cat('home', 'Home', 'home'), 0), status: 'none' as const },
  ];
  const { container } = render(<Basket items={items} />);
  expect(container.querySelectorAll('[data-yarn]').length).toBe(4);
  expect(container.textContent).toContain('₹1,240');
  expect(container.textContent).toContain('nearly gone');
  expect(container.textContent).not.toContain('Gifts');
  expect(container.querySelector('svg')!.getAttribute('aria-label')).toMatch(/Groceries ₹1,240 left/);
});

test('Spools, Tree and Clothesline render with labels', () => {
  const s = render(<Spools days={WEEK} />);
  expect(s.container.textContent).toContain('₹1,600');
  expect(s.container.querySelector('svg')!.getAttribute('aria-label')).toMatch(/Wednesday ₹1,600, over/);
  const t = render(<Tree salary={6500000} fixed={2364600} savings={1000000} toSpend={3135400} />);
  expect(t.container.textContent).toContain('₹65,000');
  expect(t.container.textContent).toContain('₹31,354');
  const c = render(<Clothesline bills={[{ dayLabel: '1st', icons: ['home', 'insurance', 'gym'], total: 2100000 }, { dayLabel: '3rd', icons: ['internet'], total: 79900 }]} />);
  expect(c.container.textContent).toContain('1st');
  expect(c.container.textContent).toContain('₹21,000');
});

test('KnotPath: every knot, glow and flag stays inside the 20pt screen margins', () => {
  for (const nowAt of [0, 6]) {
    const week = WEEK.map((d, i) => ({ ...d, state: i === nowAt ? 'now' as const : i < nowAt ? 'ok' as const : 'fut' as const }));
    const { container, unmount } = render(<KnotPath days={week} />);
    for (const c of container.querySelectorAll('circle')) {
      const cx = Number(c.getAttribute('cx') ?? 0), r = Number(c.getAttribute('r') ?? 0);
      if (!c.getAttribute('cx') || c.closest('[clip-path]')) continue; // translated marks; shading clipped to the ball
      expect(cx - r).toBeGreaterThanOrEqual(20);
      expect(cx + r).toBeLessThanOrEqual(370);
    }
    const flag = container.querySelector('[data-state="now"] g[transform^="translate"]')!;
    const fx = Number(flag.getAttribute('transform')!.match(/translate\(([\d.-]+)/)![1]);
    expect(fx).toBeGreaterThanOrEqual(20);
    expect(fx + 52).toBeLessThanOrEqual(370);
    unmount();
  }
});
