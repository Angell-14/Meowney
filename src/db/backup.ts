import type { AppData, Category, Entry, PeriodChoice, Recurring } from './schema';
import { DEFAULT_SETTINGS } from './schema';
import type { Db } from './db';

export type ParseResult = { ok: true; data: AppData } | { ok: false; reason: string };

export function backupText(d: AppData, exportedAt = Date.now()): string {
  return JSON.stringify({ app: 'tally', version: 1, exportedAt, ...d });
}
export const exportBackup = (d: AppData) => new Blob([backupText(d)], { type: 'application/json' });

const isDay = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isInt = (v: unknown) => Number.isInteger(v);
const isStr = (v: unknown) => typeof v === 'string';
const isBool = (v: unknown) => typeof v === 'boolean';
const isObj = (v: unknown) => typeof v === 'object' && v !== null && !Array.isArray(v);

function checkEntry(e: Entry, i: number): string | null {
  if (!isObj(e)) return `entry ${i + 1} is not readable`;
  if (!isStr(e.id)) return `entry ${i + 1} has no id`;
  if (e.type !== 'expense' && e.type !== 'income') return `entry ${i + 1} has an unknown type`;
  if (!isInt(e.amount) || e.amount < 0) return `entry ${i + 1} has an invalid amount`;
  if (!isDay(e.date)) return `entry ${i + 1} has an invalid date`;
  if (!isStr(e.categoryId) || !isStr(e.note) || !isBool(e.isFixed) || !isBool(e.isSalary)) return `entry ${i + 1} is incomplete`;
  return null;
}
function checkCategory(c: Category, i: number): string | null {
  if (!isObj(c)) return `category ${i + 1} is not readable`;
  if (!isStr(c.id) || !isStr(c.name) || !isStr(c.icon) || !isStr(c.color)) return `category ${i + 1} is incomplete`;
  if (c.monthlyBudget !== null && !isInt(c.monthlyBudget)) return `category ${i + 1} has an invalid budget amount`;
  if (typeof c.order !== 'number' || !isBool(c.archived)) return `category ${i + 1} is incomplete`;
  return null;
}
function checkRecurring(r: Recurring, i: number): string | null {
  if (!isObj(r)) return `bill ${i + 1} is not readable`;
  if (!isStr(r.id) || (r.type !== 'expense' && r.type !== 'income')) return `bill ${i + 1} is incomplete`;
  if (!isInt(r.amount) || r.amount < 0) return `bill ${i + 1} has an invalid amount`;
  if (!isInt(r.dayOfMonth) || r.dayOfMonth < 1 || r.dayOfMonth > 31) return `bill ${i + 1} has an invalid day`;
  if (!isDay(r.startDate) || !Array.isArray(r.skippedDates) || !r.skippedDates.every(isDay)) return `bill ${i + 1} has invalid dates`;
  if (!isBool(r.isFixed) || !isBool(r.active) || !isStr(r.note) || !isStr(r.categoryId)) return `bill ${i + 1} is incomplete`;
  return null;
}

export function parseBackup(text: string): ParseResult {
  let j: any;
  try { j = JSON.parse(text); } catch { return { ok: false, reason: "This file isn't a Meowney backup (it couldn't be read)." }; }
  if (!j || j.app !== 'tally') return { ok: false, reason: "This file isn't a Meowney backup." };
  if (j.version !== 1) return { ok: false, reason: 'This backup is from a newer version of Meowney.' };
  for (const k of ['entries', 'categories', 'recurring', 'choices']) if (!Array.isArray(j[k])) return { ok: false, reason: `The backup is missing ${k}.` };
  const problem =
    (j.entries as Entry[]).map(checkEntry).find(Boolean) ??
    (j.categories as Category[]).map(checkCategory).find(Boolean) ??
    (j.recurring as Recurring[]).map(checkRecurring).find(Boolean) ??
    ((j.choices as PeriodChoice[]).some((c) => !isObj(c) || !isStr(c.salaryEntryId) || (c.leftoverChoice !== 'save' && c.leftoverChoice !== 'carry')) ? 'a saved choice is invalid' : null);
  if (problem) return { ok: false, reason: `The backup looks damaged: ${problem}.` };
  if (j.settings !== undefined) {
    const st = j.settings;
    const badSettings = !isObj(st)
      || (st.savingsPerPeriod !== undefined && (!isInt(st.savingsPerPeriod) || st.savingsPerPeriod < 0))
      || (st.leftoverDefault !== undefined && st.leftoverDefault !== 'save' && st.leftoverDefault !== 'carry')
      || (st.lastBackupAt !== undefined && st.lastBackupAt !== null && typeof st.lastBackupAt !== 'number')
      || (st.onboardingDone !== undefined && !isBool(st.onboardingDone))
      || (st.firstUseDate !== undefined && st.firstUseDate !== null && !isDay(st.firstUseDate))
      || (st.partyShownFor !== undefined && st.partyShownFor !== null && !isStr(st.partyShownFor))
      || (st.celebratedFor !== undefined && st.celebratedFor !== null && !isDay(st.celebratedFor));
    if (badSettings) return { ok: false, reason: 'The backup looks damaged: settings are invalid.' };
  }
  return {
    ok: true,
    data: { entries: j.entries, categories: j.categories, recurring: j.recurring, choices: j.choices, settings: { ...DEFAULT_SETTINGS, ...(j.settings ?? {}) } },
  };
}

/** Validates everything first; only then replaces all data in one transaction. */
export async function restoreFromText(db: Db, text: string): Promise<ParseResult> {
  const res = parseBackup(text);
  if (res.ok) await db.replaceAll(res.data);
  return res;
}
