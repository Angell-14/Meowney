import { signal } from '@preact/signals';

export type Route = 'home' | 'activity' | 'plan' | 'settings' | 'budgets' | 'onboarding' | 'payday' | 'checkup' | 'import';
const ROUTES: Route[] = ['home', 'activity', 'plan', 'settings', 'budgets', 'onboarding', 'payday', 'checkup', 'import'];

const parse = (): Route => {
  const h = (typeof location !== 'undefined' ? location.hash : '').replace(/^#\/?/, '');
  return (ROUTES as string[]).includes(h) ? (h as Route) : 'home';
};
export const route = signal<Route>(parse());
if (typeof window !== 'undefined') window.addEventListener('hashchange', () => { route.value = parse(); });

export function go(r: Route) {
  if (typeof location !== 'undefined' && location.hash !== `#/${r}`) location.hash = `#/${r}`;
  route.value = r;
}
