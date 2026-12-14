import { activeSheet, closeSheet } from './open';
import { Sheet } from '../app/Sheet';

/** Renders whichever sheet is open. Concrete sheets register in SHEETS (Tasks 8, 10). */
export const SHEETS: Record<string, (p: { opts: any }) => preact.JSX.Element> = {};

export function SheetHost() {
  const s = activeSheet.value;
  if (!s) return null;
  const Body = SHEETS[s.kind];
  if (!Body) return <Sheet onClose={closeSheet} label="Sheet"><p class="empty">Coming soon</p></Sheet>;
  return <Body opts={s.opts} />;
}
