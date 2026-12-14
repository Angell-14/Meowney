import type { Route } from '../app/router';
import { Placeholder } from './Placeholder';

/** Route → screen component. Each screen task replaces its placeholder. */
export const SCREENS: Record<Route, () => preact.JSX.Element | null> = {
  home: Placeholder, activity: Placeholder, plan: Placeholder, settings: Placeholder,
  budgets: Placeholder, onboarding: Placeholder, payday: Placeholder,
};
