import { activeSheet } from './open';
import { EntrySheet } from './EntrySheet';

/** Renders whichever sheet is open. */
export const SHEETS: Record<string, (p: { opts: any }) => preact.JSX.Element | null> = {
  entry: EntrySheet,
};

export function SheetHost() {
  const s = activeSheet.value;
  if (!s) return null;
  const Body = SHEETS[s.kind];
  return Body ? <Body opts={s.opts} /> : null;
}
