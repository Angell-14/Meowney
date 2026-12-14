import { signal } from '@preact/signals';
import type { Category, Entry, Recurring } from '../db/schema';

export interface EntrySheetOpts { entry?: Entry; mode?: 'expense' | 'income'; salary?: boolean }
export interface AmountSheetOpts { title: string; initial: number; onSave: (paise: number) => void }
export type ActiveSheet =
  | { kind: 'entry'; opts: EntrySheetOpts }
  | { kind: 'recurring'; opts: { recurring?: Recurring } }
  | { kind: 'amount'; opts: AmountSheetOpts }
  | { kind: 'category'; opts: { category?: Category } }
  | null;

export const activeSheet = signal<ActiveSheet>(null);
export const openEntrySheet = (opts: EntrySheetOpts = {}) => { activeSheet.value = { kind: 'entry', opts }; };
export const openRecurringSheet = (recurring?: Recurring) => { activeSheet.value = { kind: 'recurring', opts: { recurring } }; };
export const openAmountSheet = (opts: AmountSheetOpts) => { activeSheet.value = { kind: 'amount', opts }; };
export const closeSheet = () => { activeSheet.value = null; };
export const openCategorySheet = (category?: Category) => { activeSheet.value = { kind: 'category', opts: { category } }; };
