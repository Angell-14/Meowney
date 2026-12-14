import type { Paise } from '../money';
import type { DayKey } from '../dates';

export type YarnColor = 'groceries' | 'eating' | 'transport' | 'shopping' | 'fun' | 'health' | 'coffee' | 'gifts' | 'home' | 'grey';

export interface Entry {
  id: string;
  type: 'expense' | 'income';
  amount: Paise;
  categoryId: string;
  note: string;
  date: DayKey;
  isFixed: boolean;
  isSalary: boolean;
  recurringId?: string;
  /** Came from a bank statement import. */
  imported?: boolean;
  /** Income that is money back for a purchase (refund, cashback); categoryId is the category it came back to. */
  refund?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: YarnColor;
  monthlyBudget: Paise | null;
  order: number;
  archived: boolean;
}

export interface Recurring {
  id: string;
  type: 'expense' | 'income';
  amount: Paise;
  categoryId: string;
  note: string;
  dayOfMonth: number;
  isFixed: boolean;
  active: boolean;
  startDate: DayKey;
  skippedDates: DayKey[];
  /** Icon from the icon set, for the bills clothesline (optional). */
  icon?: string;
}

export interface PeriodChoice {
  salaryEntryId: string;
  leftoverChoice: 'save' | 'carry';
}

export interface Settings {
  savingsPerPeriod: Paise;
  leftoverDefault: 'save' | 'carry';
  lastBackupAt: number | null;
  onboardingDone: boolean;
  partyShownFor: string | null;
  firstUseDate: DayKey | null;
  /** The last day a "Purr-fect day!" celebration was shown for. */
  celebratedFor: DayKey | null;
}

export const DEFAULT_SETTINGS: Settings = {
  savingsPerPeriod: 0,
  leftoverDefault: 'save',
  lastBackupAt: null,
  onboardingDone: false,
  partyShownFor: null,
  firstUseDate: null,
  celebratedFor: null,
};

export interface AppData {
  entries: Entry[];
  categories: Category[];
  recurring: Recurring[];
  choices: PeriodChoice[];
  settings: Settings;
}
