/**
 * Pure budget engine — spec §7. Every figure on screen comes from summarize().
 * Periods are derived from salary entries; nothing about a period is stored except
 * the leftover choice.
 */
import type { AppData, Category, Entry } from '../db/schema';
import type { Paise } from '../money';
import { addDays, diffDays, mondayOf, plannedEndFor, type DayKey } from '../dates';
import { occurrenceDates } from './recurring';

export type EngineInput = AppData;

export interface Period { salary: Entry; start: DayKey; plannedEnd: DayKey; closedOn: DayKey | null }
export type DayState = 'ok' | 'bad' | 'now' | 'fut' | 'out';
export interface DayStatus { date: DayKey; state: DayState; spent: Paise; allowance: Paise }
export type Status = 'ok' | 'careful' | 'over' | 'none';
export interface CategoryStatus {
  category: Category; weeklyBudget: Paise; spentWeek: Paise; leftWeek: Paise;
  spentPeriod: Paise; leftPeriod: Paise; status: Status;
}
export type Mood = 'happy' | 'worried' | 'sad' | 'party';
export interface Summary {
  period: Period; spendingMoney: Paise; fixedReserved: Paise; carriedIn: Paise;
  allowance: Paise; spentToday: Paise; leftToday: Paise; daysLeft: number; isLate: boolean;
  changeFromYesterday: Paise; daysToPayday: number; periodSpent: Paise; periodLeft: Paise;
  week: { start: DayKey; budget: Paise; spent: Paise; left: Paise; days: DayStatus[] };
  categories: CategoryStatus[]; streak: number; mood: Mood;
  /** Yesterday, if it counts (inside a pay period and on or after the first day of use). */
  yesterday: { date: DayKey; spent: Paise; allowance: Paise; good: boolean; logged: boolean } | null;
}

export function derivePeriods(entries: Entry[]): Period[] {
  const sal = entries.filter((e) => e.type === 'income' && e.isSalary)
    .sort((a, b) => (a.date === b.date ? a.createdAt - b.createdAt : a.date < b.date ? -1 : 1));
  // Salaries on the same day (a split salary, a bonus marked as salary) add up into one period,
  // identified by the first one logged that day.
  const byDate = new Map<DayKey, Entry>();
  for (const s of sal) {
    const prev = byDate.get(s.date);
    byDate.set(s.date, prev ? { ...prev, amount: prev.amount + s.amount } : s);
  }
  const list = [...byDate.values()];
  return list.map((s, i) => ({
    salary: s, start: s.date, plannedEnd: plannedEndFor(s.date),
    closedOn: i + 1 < list.length ? addDays(list[i + 1].date, -1) : null,
  }));
}

export const statusOf = (spent: Paise, budget: Paise): Status => {
  if (budget <= 0) return spent > 0 ? 'over' : 'ok';
  const r = spent / budget;
  return r < 0.85 ? 'ok' : r <= 1 ? 'careful' : 'over';
};

/** Shared, memoised view of one data set. */
function makeCtx(input: EngineInput) {
  const periods = derivePeriods(input.entries);
  const flexByDay = new Map<DayKey, Paise>();
  const flexByCatDay = new Map<string, Paise>();
  for (const e of input.entries) {
    if (e.type !== 'expense' || e.isFixed) continue;
    flexByDay.set(e.date, (flexByDay.get(e.date) ?? 0) + e.amount);
    const k = `${e.categoryId}|${e.date}`;
    flexByCatDay.set(k, (flexByCatDay.get(k) ?? 0) + e.amount);
  }
  const flex = (d: DayKey) => flexByDay.get(d) ?? 0;
  const flexSum = (a: DayKey, b: DayKey) => {
    let t = 0;
    for (const [d, v] of flexByDay) if (d >= a && d <= b) t += v;
    return t;
  };
  const catSum = (cat: string, a: DayKey, b: DayKey) => {
    let t = 0;
    for (const [k, v] of flexByCatDay) {
      const [c, d] = k.split('|');
      if (c === cat && d >= a && d <= b) t += v;
    }
    return t;
  };
  const logged = new Set(input.entries.filter((e) => e.recurringId).map((e) => `${e.recurringId}|${e.date}`));
  const choiceFor = (salaryId: string) =>
    input.choices.find((c) => c.salaryEntryId === salaryId)?.leftoverChoice ?? input.settings.leftoverDefault;

  const fixedReserved = (i: number, asOf: DayKey): Paise => {
    const p = periods[i];
    let t = 0;
    for (const e of input.entries) {
      if (e.type === 'expense' && e.isFixed && e.date >= p.start && (p.closedOn === null || e.date <= p.closedOn)) t += e.amount;
    }
    if (p.closedOn === null) {
      for (const r of input.recurring) {
        if (r.type !== 'expense' || !r.isFixed) continue;
        for (const d of occurrenceDates(r, asOf, p.plannedEnd)) {
          if (!logged.has(`${r.id}|${d}`) && !r.skippedDates.includes(d)) t += r.amount;
        }
      }
    }
    return t;
  };
  const otherIncome = (i: number, asOf: DayKey): Paise => {
    const p = periods[i];
    const end = p.closedOn ?? asOf;
    return input.entries
      .filter((e) => e.type === 'income' && !e.isSalary && e.date >= p.start && e.date <= end)
      .reduce((t, e) => t + e.amount, 0);
  };
  const carryMemo = new Map<number, Paise>();
  const carriedIn = (i: number): Paise => {
    if (i === 0) return 0;
    if (carryMemo.has(i)) return carryMemo.get(i)!;
    const left = leftover(i - 1);
    const v = left < 0 || choiceFor(periods[i].salary.id) === 'carry' ? left : 0;
    carryMemo.set(i, v);
    return v;
  };
  const spendingMoney = (i: number, asOf: DayKey): Paise =>
    periods[i].salary.amount + otherIncome(i, asOf) + carriedIn(i) - fixedReserved(i, asOf) - input.settings.savingsPerPeriod;
  function leftover(i: number): Paise {
    const p = periods[i];
    const end = p.closedOn ?? p.plannedEnd;
    return spendingMoney(i, end) - flexSum(p.start, end);
  }
  const allowanceOn = (i: number, d: DayKey, sm: Paise): Paise => {
    const p = periods[i];
    const daysLeft = Math.max(1, diffDays(d, p.plannedEnd) + 1);
    return Math.max(0, Math.floor((sm - flexSum(p.start, addDays(d, -1))) / daysLeft));
  };
  const indexFor = (d: DayKey): number => {
    for (let i = periods.length - 1; i >= 0; i--) if (periods[i].start <= d) return i;
    return -1;
  };
  return { periods, flex, flexSum, catSum, fixedReserved, carriedIn, spendingMoney, leftover, allowanceOn, indexFor };
}

export function leftoverOf(input: EngineInput, period: Period): Paise {
  const c = makeCtx(input);
  const i = c.periods.findIndex((p) => p.salary.id === period.salary.id);
  return i < 0 ? 0 : c.leftover(i);
}

export function summarize(input: EngineInput, today: DayKey): Summary | null {
  const c = makeCtx(input);
  const i = c.indexFor(today);
  if (i < 0) return null;
  const p = c.periods[i];
  const sm = c.spendingMoney(i, today);
  const allowance = c.allowanceOn(i, today, sm);
  const spentToday = c.flex(today);
  const yesterday = addDays(today, -1);
  const lastDay = p.closedOn ?? (today > p.plannedEnd ? today : p.plannedEnd);

  // Days before the owner started using the app are never judged (their spending was a rough guess).
  const firstUse = input.settings.firstUseDate ?? '';
  // week (Mon–Sun), only the part inside this period
  const mon = mondayOf(today);
  const inPeriod = (d: DayKey) => d >= p.start && d <= lastDay;
  const firstWeekDay = mon > p.start ? mon : p.start;
  const days: DayStatus[] = [];
  let weekDaysIn = 0, weekSpent = 0;
  for (let k = 0; k < 7; k++) {
    const d = addDays(mon, k);
    if (!inPeriod(d)) { days.push({ date: d, state: 'out', spent: 0, allowance: 0 }); continue; }
    weekDaysIn++;
    const spent = c.flex(d);
    weekSpent += d <= today ? spent : 0;
    const al = d <= today ? c.allowanceOn(i, d, sm) : 0;
    const state: DayState = d === today ? 'now' : d > today ? 'fut' : d < firstUse || spent <= al ? 'ok' : 'bad';
    days.push({ date: d, state, spent, allowance: al });
  }
  const weekBudget = c.allowanceOn(i, firstWeekDay, sm) * weekDaysIn;

  // categories
  const periodLen = diffDays(p.start, p.plannedEnd) + 1;
  const weekEnd = addDays(mon, 6) < lastDay ? addDays(mon, 6) : lastDay;
  const categories: CategoryStatus[] = input.categories
    .filter((cat) => !cat.archived)
    .sort((a, b) => a.order - b.order)
    .map((cat) => {
      const spentWeek = c.catSum(cat.id, firstWeekDay, weekEnd);
      const spentPeriod = c.catSum(cat.id, p.start, lastDay);
      if (cat.monthlyBudget === null) {
        return { category: cat, weeklyBudget: 0, spentWeek, leftWeek: 0, spentPeriod, leftPeriod: 0, status: 'none' as Status };
      }
      const weeklyBudget = Math.round((cat.monthlyBudget * 7) / periodLen);
      return {
        category: cat, weeklyBudget, spentWeek, leftWeek: weeklyBudget - spentWeek,
        spentPeriod, leftPeriod: cat.monthlyBudget - spentPeriod, status: statusOf(spentWeek, weeklyBudget),
      };
    });

  // streak: good days in a row ending yesterday, since first use
  const since = input.settings.firstUseDate ?? c.periods[0].start;
  let streak = 0;
  for (let d = yesterday; d >= since; d = addDays(d, -1)) {
    const j = c.indexFor(d);
    if (j < 0) break;
    const smj = j === i ? sm : c.spendingMoney(j, c.periods[j].closedOn ?? d);
    if (c.flex(d) > c.allowanceOn(j, d, smj)) break;
    streak++;
  }

  const payday = input.entries.some((e) => e.isSalary && e.type === 'income' && e.date === today);
  let mood: Mood;
  if (payday || (streak === 7 && input.settings.partyShownFor !== today)) mood = 'party';
  else if (allowance === 0) mood = spentToday > 0 ? 'sad' : 'happy';
  else {
    const r = spentToday / allowance;
    mood = r < 0.85 ? 'happy' : r <= 1 ? 'worried' : 'sad';
  }

  let yday: Summary['yesterday'] = null;
  const yi = c.indexFor(yesterday);
  if (yi >= 0 && yesterday >= firstUse) {
    const smy = yi === i ? sm : c.spendingMoney(yi, c.periods[yi].closedOn ?? yesterday);
    const al = c.allowanceOn(yi, yesterday, smy), spent = c.flex(yesterday);
    yday = { date: yesterday, spent, allowance: al, good: spent <= al, logged: input.entries.some((e) => e.date === yesterday && !e.recurringId) };
  }

  const periodSpent = c.flexSum(p.start, today);
  return {
    period: p, spendingMoney: sm, fixedReserved: c.fixedReserved(i, today), carriedIn: c.carriedIn(i),
    allowance, spentToday, leftToday: allowance - spentToday,
    daysLeft: Math.max(1, diffDays(today, p.plannedEnd) + 1), isLate: today > p.plannedEnd,
    changeFromYesterday: yesterday >= p.start && yesterday >= firstUse ? allowance - c.allowanceOn(i, yesterday, sm) : 0,
    daysToPayday: Math.max(0, diffDays(today, p.plannedEnd)),
    periodSpent, periodLeft: sm - periodSpent,
    week: { start: mon, budget: weekBudget, spent: weekSpent, left: weekBudget - weekSpent, days },
    categories, streak, mood, yesterday: yday,
  };
}

/** Status of arbitrary days (e.g. for the Activity timeline): ok/bad against that day's own allowance. */
export function statusForDays(input: EngineInput, days: DayKey[], today: DayKey): Map<DayKey, DayState> {
  const c = makeCtx(input);
  const out = new Map<DayKey, DayState>();
  const smCache = new Map<number, Paise>();
  for (const d of days) {
    const i = c.indexFor(d);
    if (i < 0) { out.set(d, 'out'); continue; }
    if (d === today) { out.set(d, 'now'); continue; }
    if (d > today) { out.set(d, 'fut'); continue; }
    if (d < (input.settings.firstUseDate ?? '')) { out.set(d, 'ok'); continue; }
    if (!smCache.has(i)) {
      const p = c.periods[i];
      smCache.set(i, c.spendingMoney(i, p.closedOn ?? today));
    }
    out.set(d, c.flex(d) > c.allowanceOn(i, d, smCache.get(i)!) ? 'bad' : 'ok');
  }
  return out;
}

/** Flexible spending per salary period (oldest first, last n) for the "Last 6 months" spools. */
export function periodHistory(input: EngineInput, n: number, today: DayKey): Array<{ start: DayKey; spent: Paise; current: boolean }> {
  const c = makeCtx(input);
  const cur = c.indexFor(today);
  return c.periods
    .map((p, i) => ({ start: p.start, spent: c.flexSum(p.start, p.closedOn ?? today), current: i === cur }))
    .filter((_, i) => i <= cur)
    .slice(-n);
}
