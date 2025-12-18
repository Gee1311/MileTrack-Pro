import { Trip, AppSettings, TripType } from '../types';

export const classifyTrip = (
  startTime: number,
  endTime: number,
  distanceMeters: number,
  settings: AppSettings
): TripType => {
  const startDate = new Date(startTime);
  const dayOfWeek = startDate.getDay();
  
  // 1. Check if it's a work day
  if (!settings.workDays.includes(dayOfWeek)) {
    return TripType.PERSONAL;
  }

  // 2. Check if it's within business hours
  const startHour = startDate.getHours();
  const startMinute = startDate.getMinutes();
  const currentTimeVal = startHour * 60 + startMinute;

  const [bhStartHour, bhStartMinute] = settings.businessHoursStart.split(':').map(Number);
  const [bhEndHour, bhEndMinute] = settings.businessHoursEnd.split(':').map(Number);
  
  const bhStartVal = bhStartHour * 60 + bhStartMinute;
  const bhEndVal = bhEndHour * 60 + bhEndMinute;

  const isWithinHours = currentTimeVal >= bhStartVal && currentTimeVal <= bhEndVal;

  if (isWithinHours) {
    // 3. Heuristic: Speed Check (Optional refinement)
    // If average speed is extremely low (< 10km/h), it might be personal errands in traffic/neighborhood
    // But typically, Time is the strongest indicator for auto-classification.
    const durationHours = (endTime - startTime) / (1000 * 60 * 60);
    const distanceKm = distanceMeters / 1000;
    const avgSpeedKmH = durationHours > 0 ? distanceKm / durationHours : 0;

    // Example: If speed is very low (< 5 km/h) it might be walking or parking lot movement
    // For now, we trust the Time settings primarily as requested.
    return TripType.BUSINESS;
  }

  return TripType.PERSONAL;
};