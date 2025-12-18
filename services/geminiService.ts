import { GoogleGenAI } from "@google/genai";
import { Trip, AppSettings } from '../types';
import { formatDistance, formatDuration } from '../utils/geo';

export const analyzeTripWithGemini = async (trip: Trip, settings: AppSettings): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-2.5-flash";

  const distanceStr = formatDistance(trip.distance, settings.unit) + ' ' + settings.unit;
  const durationStr = trip.endTime ? formatDuration(trip.endTime - trip.startTime) : 'N/A';
  const dateStr = new Date(trip.startTime).toLocaleDateString();
  const timeStr = new Date(trip.startTime).toLocaleTimeString();
  
  const prompt = `
    You are a professional business assistant. I need a short, compliant justification for a mileage expense report.
    
    Trip Details:
    - Date: ${dateStr}
    - Time: ${timeStr}
    - Duration: ${durationStr}
    - Distance: ${distanceStr}
    - Type: ${trip.type}
    
    Task:
    Generate a concise, professional "Purpose of Trip" description. 
    If the trip is marked as "Business", invent a plausible generic business scenario based on the time of day (e.g., Client lunch, Site visit, Morning commute to client).
    If it is "Personal", just state "Personal Commute" or similar.
    Keep it under 20 words.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return "Could not generate analysis.";
  }
};