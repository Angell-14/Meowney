import type { Route } from '../app/router';
import { Placeholder } from './Placeholder';
import { Home } from './Home';
import { Activity } from './Activity';
import { Plan } from './Plan';
import { Payday } from './Payday';
import { Budgets } from './Budgets';
import { Settings } from './Settings';

/** Route → screen component. Each screen task replaces its placeholder. */
export const SCREENS: Record<Route, () => preact.JSX.Element | null> = {
  home: Home, activity: Activity, plan: Plan, settings: Settings,
  budgets: Budgets, onboarding: Placeholder, payday: Payday,
};
