export enum TripType {
  BUSINESS = 'Business',
  PERSONAL = 'Personal'
}

export interface User {
  id: string;
  name: string;
  email: string;
  photoUrl?: string;
}

export interface Coordinate {
  latitude: number;
  longitude: number;
  timestamp: number;
  speed: number | null;
}

export interface Trip {
  id: string;
  startTime: number;
  endTime?: number;
  distance: number; // in meters
  type: TripType;
  coordinates: Coordinate[];
  startAddress?: string;
  endAddress?: string;
  notes?: string;
  geminiAnalysis?: string;
}

export interface AppSettings {
  mileageRate: number; // currency per unit
  unit: 'miles' | 'km';
  currencySymbol: string;
  businessHoursStart: string; // Format "HH:mm"
  businessHoursEnd: string; // Format "HH:mm"
  workDays: number[]; // 0=Sun, 1=Mon, ..., 6=Sat
}

export interface GroupMember {
  id: string;
  name: string;
  role: 'admin' | 'member';
  joinedAt: number;
  contributionDistance: number; // meters
}

export interface Group {
  id: string;
  name: string;
  description: string;
  inviteCode: string;
  members: GroupMember[];
  createdBy: string;
  totalDistance: number; // meters
  createdAt: number;
}