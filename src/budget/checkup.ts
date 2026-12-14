/**
 * Patchy's money check-up: where the money goes and where you could cut. Pure maths on your own entries,
 * on the phone; every tip shows the numbers it is based on.
 */
import type { AppData, Entry } from '../db/schema';
import type { Paise } from '../money';
import { addDays, diffDays, type DayKey } from '../dates';

export interface CatSpend { categoryId: string; total: Paise; monthly: Paise; share: number; budget: Paise | null }
export interface Place { name: string; categoryId: string; total: Paise; count: number; avg: Paise; perMonth: number }
export interface Sub { name: string; monthly: Paise; months: number }
export interface Tip { id: string; title: string; detail: string; saving: Paise; action?: { type: 'budget'; categoryId: string; amount: Paise } }
export interface Checkup {
  from: DayKey; to: DayKey; months: number; days: number; enough: boolean;
  everydayMonthly: Paise; billsMonthly: Paise;
  byCategory: CatSpend[]; places: Place[]; small: Place[]; subscriptions: Sub[];
  weekend: { weekendPerDay: Paise; weekdayPerDay: Paise; ratio: number } | null;
  tips: Tip[]; couldSave: Paise;
}

const isLump = (e: Entry) => /^Before (Meowney|Tally)$/.test(e.note) && !e.recurringId;
// Repeating payments you don't "cancel": rent, loans, insurance, utilities, internet and phone.
const ESSENTIAL = /rent|landlord|emi|loan|insurance|\blic\b|policy|electric|water|gas\b|bill|fibernet|broadband|wifi|jio|airtel|\bvi\b|bsnl|recharge|maid|school|fees|sip|mutual\s*fund/i;
const DISCRETIONARY = new Set(['eating', 'shopping', 'fun', 'coffee', 'transport', 'gifts', 'other']);
const nameOf = (e: Entry) => (e.note.trim() || e.categoryId).replace(/\s+/g, ' ');
const keyOf = (s: string) => s.toLowerCase();
const r500 = (p: Paise) => Math.floor(p / 50000) * 50000; // round down to ₹500
const rupees = (p: Paise) => `₹${Math.round(p / 100).toLocaleString('en-IN')}`;

export function checkup(data: AppData, today: DayKey, months: 1 | 3): Checkup {
  const windowDays = months * 30;
  const from = addDays(today, -(windowDays - 1));
  const spends = data.entries.filter((e) => e.type === 'expense' && !isLump(e) && e.date >= from && e.date <= today);
  // How far back your data goes: things you logged or imported (not bills the app added), or the day you started.
  const yours = spends.filter((e) => !e.recurringId);
  const firstUse = data.settings.firstUseDate ?? today;
  const earliest = yours.reduce<DayKey>((m, e) => (e.date < m ? e.date : m), firstUse < from ? from : firstUse);
  const days = Math.min(windowDays, diffDays(earliest, today) + 1);
  const perMonth = (p: number) => Math.round((p * 30) / days);
  const everyday = spends.filter((e) => !e.isFixed);
  const bills = spends.filter((e) => e.isFixed);
  const everydayTotal = everyday.reduce((t, e) => t + e.amount, 0);

  // where it goes (everyday spending)
  const refunds = data.entries.filter((e) => e.type === 'income' && e.refund && e.date >= from && e.date <= today);
  const byCat = new Map<string, number>();
  for (const e of everyday) byCat.set(e.categoryId, (byCat.get(e.categoryId) ?? 0) + e.amount);
  for (const e of refunds) if (byCat.has(e.categoryId)) byCat.set(e.categoryId, Math.max(0, byCat.get(e.categoryId)! - e.amount));
  const budgetOf = (id: string) => data.categories.find((c) => c.id === id)?.monthlyBudget ?? null;
  const netTotal = [...byCat.values()].reduce((t, v) => t + v, 0);
  const byCategory: CatSpend[] = [...byCat].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])
    .map(([categoryId, total]) => ({ categoryId, total, monthly: perMonth(total), share: netTotal ? total / netTotal : 0, budget: budgetOf(categoryId) }));

  // places you spend at (everyday)
  const placeMap = new Map<string, Place>();
  for (const e of everyday) {
    const k = keyOf(nameOf(e));
    const p = placeMap.get(k) ?? { name: nameOf(e), categoryId: e.categoryId, total: 0, count: 0, avg: 0, perMonth: 0 };
    p.total += e.amount; p.count++;
    placeMap.set(k, p);
  }
  for (const e of refunds) {
    const p = placeMap.get(keyOf(nameOf(e)));
    if (p) p.total = Math.max(0, p.total - e.amount);
  }
  const allPlaces = [...placeMap.values()].map((p) => ({ ...p, avg: Math.round(p.total / p.count), perMonth: (p.count * 30) / days }));
  const places = allPlaces.filter((p) => p.count >= 2).sort((a, b) => b.total - a.total).slice(0, 6);
  // small things that add up: ₹300 or less a time, at least ~4 times a month, ₹500+ in total
  const small = allPlaces.filter((p) => p.avg <= 30000 && p.perMonth >= 4 && p.total >= 50000).sort((a, b) => b.total - a.total).slice(0, 4);

  // subscriptions: the same place and (almost) the same amount in 2+ different months (looks back 6 months)
  const subFrom = addDays(today, -183);
  const subMap = new Map<string, Entry[]>();
  for (const e of data.entries) if (e.type === 'expense' && !isLump(e) && e.date >= subFrom && e.date <= today) {
    const k = keyOf(nameOf(e)); subMap.set(k, [...(subMap.get(k) ?? []), e]);
  }
  const subscriptions: Sub[] = [];
  for (const list of subMap.values()) {
    const amt = list[list.length - 1].amount;
    const same = list.filter((e) => Math.abs(e.amount - amt) <= amt * 0.1);
    const monthsSeen = new Set(same.map((e) => e.date.slice(0, 7))).size;
    // a subscription charges once a month, on about the same day of the month
    const dom = same.map((e) => Number(e.date.slice(8, 10)));
    const steady = Math.max(...dom) - Math.min(...dom) <= 5;
    if (monthsSeen >= 2 && same.length === monthsSeen && steady) subscriptions.push({ name: nameOf(list[0]), monthly: amt, months: monthsSeen });
  }
  subscriptions.sort((a, b) => b.monthly - a.monthly);

  // weekends vs weekdays (everyday spending per day)
  let we = 0, wd = 0, weDays = 0, wdDays = 0;
  for (let i = 0; i < days; i++) {
    const d = addDays(today, -i);
    const dow = new Date(`${d}T12:00:00`).getDay();
    if (dow === 0 || dow === 6) weDays++; else wdDays++;
  }
  for (const e of everyday) {
    const dow = new Date(`${e.date}T12:00:00`).getDay();
    if (dow === 0 || dow === 6) we += e.amount; else wd += e.amount;
  }
  const weekend = weDays && wdDays && wd > 0
    ? { weekendPerDay: Math.round(we / weDays), weekdayPerDay: Math.round(wd / wdDays), ratio: we / weDays / (wd / wdDays) }
    : null;

  // tips, each with the monthly saving worked out
  const tips: Tip[] = [];
  for (const c of byCategory.slice(0, 3)) {
    if (c.share < 0.15 || !DISCRETIONARY.has(c.categoryId) && c.categoryId !== 'groceries') continue;
    const name = data.categories.find((x) => x.id === c.categoryId)?.name ?? 'Other';
    if (c.budget !== null && c.monthly > c.budget) {
      tips.push({ id: `over:${c.categoryId}`, title: `${name} is over its budget`, detail: `About ${rupees(c.monthly)} a month against a ${rupees(c.budget)} budget.`, saving: c.monthly - c.budget });
    } else if (c.budget === null && c.categoryId !== 'other') {
      const amount = r500(c.monthly * 0.85);
      if (amount > 0 && c.monthly - amount >= 20000) {
        tips.push({ id: `budget:${c.categoryId}`, title: `Give ${name} a budget`, detail: `${name} is ${Math.round(c.share * 100)}% of your everyday spending, about ${rupees(c.monthly)} a month. A ${rupees(amount)} budget keeps it in check.`, saving: c.monthly - amount, action: { type: 'budget', categoryId: c.categoryId, amount } });
      }
    }
  }
  for (const p of places) {
    if (!DISCRETIONARY.has(p.categoryId) || p.perMonth < 4 || p.avg <= 30000 && small.some((s) => s.name === p.name)) continue;
    const now = Math.round(p.perMonth), to = Math.max(1, Math.round(now * (2 / 3)));
    if (now - to < 1) continue;
    tips.push({ id: `place:${p.name}`, title: `Fewer ${p.name} ${p.categoryId === 'eating' ? 'orders' : 'trips'}`, detail: `About ${now} a month at ${rupees(p.avg)} each. Going to ${to} a month saves this much.`, saving: (now - to) * p.avg });
  }
  for (const s of small) {
    tips.push({ id: `small:${s.name}`, title: `${s.name} adds up`, detail: `${rupees(s.avg)} × ${s.count} = ${rupees(s.total)} in ${days} days. Half as often saves this much.`, saving: Math.round((s.avg * s.perMonth) / 2) });
  }
  for (const s of subscriptions.filter((x) => !ESSENTIAL.test(x.name)).slice(0, 3)) {
    tips.push({ id: `sub:${s.name}`, title: `Still using ${s.name}?`, detail: `${rupees(s.monthly)} every month. Cancelling one you don't use saves it all.`, saving: s.monthly });
  }
  if (weekend && weekend.ratio >= 1.5) {
    tips.push({ id: 'weekend', title: 'Weekends cost more', detail: `About ${rupees(weekend.weekendPerDay)} a day on weekends vs ${rupees(weekend.weekdayPerDay)} on weekdays. Planning one weekend treat saves this much.`, saving: Math.round(((weekend.weekendPerDay - weekend.weekdayPerDay) * 8.6) / 2) });
  }
  tips.sort((a, b) => b.saving - a.saving);
  const top = tips.slice(0, 6);

  return {
    from, to: today, months, days, enough: days >= 7 && spends.length >= 5,
    everydayMonthly: perMonth(netTotal), billsMonthly: perMonth(bills.reduce((t, e) => t + e.amount, 0)),
    byCategory, places, small, subscriptions, weekend, tips: top,
    couldSave: top.reduce((t, x) => t + x.saving, 0),
  };
}

/**
 * A plain-text summary to paste into Claude or ChatGPT: totals per category, places (shops/apps only, never
 * people you paid), subscriptions and habits. No account numbers, no dates of single payments.
 */
export function checkupSummary(r: Checkup, catName: (id: string) => string): string {
  const L: string[] = [];
  L.push(`My spending over the last ${r.days} days (from my budgeting app, amounts in Indian rupees, per month):`);
  L.push(`- Everyday spending: about ${rupees(r.everydayMonthly)} a month. Bills and subscriptions: about ${rupees(r.billsMonthly)} a month.`);
  L.push('', 'By category (per month, share of everyday spending):');
  for (const c of r.byCategory.slice(0, 8)) L.push(`- ${catName(c.categoryId)}: ${rupees(c.monthly)} (${Math.round(c.share * 100)}%)${c.budget !== null ? `, budget ${rupees(c.budget)}` : ''}`);
  const shops = r.places.filter((p) => p.categoryId !== 'other');
  if (shops.length) {
    L.push('', 'Places I spend at most:');
    for (const p of shops) L.push(`- ${p.name}: ${p.count} times, ${rupees(p.avg)} on average, ${rupees(p.total)} in total`);
  }
  if (r.subscriptions.length) {
    L.push('', 'Repeating payments:');
    for (const s of r.subscriptions) L.push(`- ${s.name}: ${rupees(s.monthly)} a month`);
  }
  if (r.weekend) L.push('', `Weekends: about ${rupees(r.weekend.weekendPerDay)} a day; weekdays: about ${rupees(r.weekend.weekdayPerDay)} a day.`);
  L.push('', 'Where can I realistically cut back without being miserable? Give me 3–5 specific, practical changes with how much each saves a month.');
  return L.join('\n');
}
