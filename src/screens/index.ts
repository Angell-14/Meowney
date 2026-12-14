import type { Route } from '../app/router';
import { Placeholder } from './Placeholder';
import { Home } from './Home';

/** Route → screen component. Each screen task replaces its placeholder. */
export const SCREENS: Record<Route, () => preact.JSX.Element | null> = {
  home: Home, activity: Placeholder, plan: Placeholder, settings: Placeholder,
  budgets: Placeholder, onboarding: Placeholder, payday: Placeholder,
};
