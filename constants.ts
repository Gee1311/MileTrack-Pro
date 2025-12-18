import { AppSettings } from './types';

export const DEFAULT_SETTINGS: AppSettings = {
  mileageRate: 0.67, // IRS 2024 standard rate approx
  unit: 'miles',
  currencySymbol: '$',
  businessHoursStart: '09:00',
  businessHoursEnd: '17:00',
  workDays: [1, 2, 3, 4, 5] // Mon-Fri
};

export const STORAGE_KEYS = {
  TRIPS: 'miletrack_trips_v1',
  SETTINGS: 'miletrack_settings_v1',
  GROUPS: 'miletrack_groups_v1'
};