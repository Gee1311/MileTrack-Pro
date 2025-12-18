import { Trip, AppSettings, Group } from '../types';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../constants';

export const getTrips = (): Trip[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.TRIPS);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error("Failed to load trips", e);
    return [];
  }
};

export const saveTrip = (trip: Trip): void => {
  const trips = getTrips();
  const updatedTrips = [trip, ...trips];
  localStorage.setItem(STORAGE_KEYS.TRIPS, JSON.stringify(updatedTrips));
};

export const updateTrip = (updatedTrip: Trip): void => {
  const trips = getTrips();
  const index = trips.findIndex(t => t.id === updatedTrip.id);
  if (index !== -1) {
    trips[index] = updatedTrip;
    localStorage.setItem(STORAGE_KEYS.TRIPS, JSON.stringify(trips));
  }
}

export const deleteTrip = (id: string): void => {
  const trips = getTrips();
  const filtered = trips.filter(t => t.id !== id);
  localStorage.setItem(STORAGE_KEYS.TRIPS, JSON.stringify(filtered));
};

export const getSettings = (): AppSettings => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings: AppSettings): void => {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
};

// Groups
export const getGroups = (): Group[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.GROUPS);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error("Failed to load groups", e);
    return [];
  }
};

export const saveGroup = (group: Group): void => {
  const groups = getGroups();
  const updatedGroups = [group, ...groups];
  localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(updatedGroups));
};

export const updateGroup = (updatedGroup: Group): void => {
  const groups = getGroups();
  const index = groups.findIndex(g => g.id === updatedGroup.id);
  if (index !== -1) {
    groups[index] = updatedGroup;
    localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
  }
};

export const deleteGroup = (id: string): void => {
  const groups = getGroups();
  const filtered = groups.filter(g => g.id !== id);
  localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(filtered));
};

export const clearAllData = (): void => {
  localStorage.removeItem(STORAGE_KEYS.TRIPS);
  localStorage.removeItem(STORAGE_KEYS.SETTINGS);
  localStorage.removeItem(STORAGE_KEYS.GROUPS);
};