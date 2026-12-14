import { signal } from '@preact/signals';

const msg = signal<string | null>(null);
let t: ReturnType<typeof setTimeout> | undefined;
export function toast(m: string) {
  msg.value = m;
  if (t) clearTimeout(t);
  t = setTimeout(() => { msg.value = null; }, 2500);
}
export function Toast() {
  return msg.value ? <div class="toast" role="status">{msg.value}</div> : null;
}
