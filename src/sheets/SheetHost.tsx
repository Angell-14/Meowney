import { activeSheet } from './open';
import { EntrySheet } from './EntrySheet';
import { RecurringSheet } from './RecurringSheet';
import { AmountSheet } from './AmountSheet';
import { CategorySheet } from './CategorySheet';

/** Renders whichever sheet is open. */
export const SHEETS: Record<string, (p: { opts: any }) => preact.JSX.Element | null> = {
  entry: EntrySheet,
  recurring: RecurringSheet,
  amount: AmountSheet,
  category: CategorySheet,
};

export function SheetHost() {
  const s = activeSheet.value;
  if (!s) return null;
  const Body = SHEETS[s.kind];
  return Body ? <Body opts={s.opts} /> : null;
}
