import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Square, Navigation, AlertTriangle, List, Check, Clock, MapPin } from 'lucide-react';
import { Trip, TripType, Coordinate, AppSettings } from '../types';
import { calculateDistance, formatDistance, formatDuration } from '../utils/geo';
import { saveTrip } from '../services/storageService';

interface TrackerProps {
  settings: AppSettings;
  onTripSaved: () => void;
}

const Tracker: React.FC<TrackerProps> = ({ settings, onTripSaved }) => {
  const [isTracking, setIsTracking] = useState(false);
  const [currentDistance, setCurrentDistance] = useState(0); // in meters
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState<number | null>(null);
  
  // TripType state defaults to Business
  const [selectedType, setSelectedType] = useState<TripType>(TripType.BUSINESS);
  
  const [coordinates, setCoordinates] = useState<Coordinate[]>([]);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Post-trip Modal State
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [pendingTrip, setPendingTrip] = useState<Trip | null>(null);
  const [tripNotes, setTripNotes] = useState('');

  const watchId = useRef<number | null>(null);
  const lastPosition = useRef<Coordinate | null>(null);
  const timerRef = useRef<number | null>(null);

  // Timer effect
  useEffect(() => {
    if (isTracking && startTime) {
      timerRef.current = window.setInterval(() => {
        setElapsedTime(Date.now() - startTime);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTracking, startTime]);

  const handleStart = () => {
    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by your browser");
      return;
    }

    setGpsError(null);
    setIsTracking(true);
    setStartTime(Date.now());
    setCoordinates([]);
    setCurrentDistance(0);
    setCurrentSpeed(0);
    lastPosition.current = null;

    watchId.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, speed } = position.coords;
        const timestamp = position.timestamp;
        const newCoord: Coordinate = { latitude, longitude, timestamp, speed };

        setCurrentSpeed(speed);
        
        // Update distance
        if (lastPosition.current) {
            const dist = calculateDistance(
                lastPosition.current.latitude,
                lastPosition.current.longitude,
                latitude,
                longitude
            );
            // Filter GPS noise: ignore tiny movements if speed is very low or dist is negligible
            if (dist > 5) { 
                setCurrentDistance((prev) => prev + dist);
                setCoordinates((prev) => [...prev, newCoord]);
                lastPosition.current = newCoord;
            }
        } else {
            setCoordinates([newCoord]);
            lastPosition.current = newCoord;
        }
      },
      (error) => {
        console.error("GPS Error", error);
        setGpsError(error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 1000,
      }
    );
  };

  const handleStop = useCallback(() => {
    // 1. Stop tracking mechanisms
    setIsTracking(false);
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
    }
    
    // 2. Prepare Trip Data but don't save yet
    if (startTime) {
        const endTime = Date.now();
        
        const newTrip: Trip = {
            id: crypto.randomUUID(),
            startTime,
            endTime,
            distance: currentDistance,
            type: selectedType,
            coordinates,
        };

        setPendingTrip(newTrip);
        setTripNotes(''); // Reset notes
        setShowSummaryModal(true);
    } else {
        // Fallback cleanup if somehow start time is missing
        resetTrackerState();
    }
  }, [startTime, currentDistance, selectedType, coordinates, settings]);

  const resetTrackerState = () => {
    setStartTime(null);
    setElapsedTime(0);
    setCurrentDistance(0);
    setCurrentSpeed(0);
    setCoordinates([]);
    lastPosition.current = null;
    setSelectedType(TripType.BUSINESS);
    setPendingTrip(null);
    setShowSummaryModal(false);
  };

  const handleSaveTrip = () => {
      if (pendingTrip) {
          const finalTrip = { ...pendingTrip, notes: tripNotes };
          saveTrip(finalTrip);
          onTripSaved();
      }
      resetTrackerState();
  };

  const addBulletPoint = () => {
      setTripNotes(prev => {
          const prefix = prev.length > 0 && !prev.endsWith('\n') ? '\n' : '';
          return prev + prefix + '• ';
      });
  };

  return (
    <>
        <div className="flex flex-col items-center justify-center space-y-8 py-8 w-full max-w-md mx-auto">
        {/* HUD Circle */}
        <div className="relative w-64 h-64 rounded-full bg-white shadow-xl flex flex-col items-center justify-center border-4 border-slate-100">
            <div className="text-sm text-slate-400 font-medium uppercase tracking-wider mb-1 flex items-center">
                {selectedType}
            </div>
            <div className="text-5xl font-bold text-slate-800 tracking-tighter">
                {formatDistance(currentDistance, settings.unit)}
            </div>
            <div className="text-xl text-slate-500 font-medium mt-1">
                {settings.unit.toUpperCase()}
            </div>
            
            {/* Speed Indicator */}
            <div className="absolute bottom-10 flex items-center space-x-2 text-slate-400">
                <Navigation size={16} />
                <span className="text-sm font-semibold">
                    {currentSpeed ? (currentSpeed * (settings.unit === 'miles' ? 2.23694 : 3.6)).toFixed(0) : 0} 
                    <span className="text-xs ml-0.5">{settings.unit === 'miles' ? 'MPH' : 'KMH'}</span>
                </span>
            </div>

            {isTracking && (
                <div className="absolute -top-2">
                    <span className="relative flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-green-500"></span>
                    </span>
                </div>
            )}
        </div>

        {/* Timer & Meta */}
        <div className="grid grid-cols-2 gap-4 w-full px-4">
            <div className="bg-white p-4 rounded-2xl shadow-sm text-center">
                <div className="text-xs text-slate-400 uppercase">Duration</div>
                <div className="text-2xl font-mono font-semibold text-slate-700">
                    {formatDuration(elapsedTime)}
                </div>
            </div>
            <div className="bg-white p-4 rounded-2xl shadow-sm text-center">
                <div className="text-xs text-slate-400 uppercase">Value</div>
                <div className="text-2xl font-mono font-semibold text-emerald-600">
                    {settings.currencySymbol}
                    {((currentDistance / (settings.unit === 'miles' ? 1609.34 : 1000)) * settings.mileageRate).toFixed(2)}
                </div>
            </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center w-full px-4 space-y-4">
            {!isTracking ? (
                <>
                    <div className="flex bg-slate-200 p-1 rounded-full w-full max-w-xs">
                        <button 
                            onClick={() => setSelectedType(TripType.BUSINESS)}
                            className={`flex-1 py-2 rounded-full text-sm font-semibold transition-all ${selectedType === TripType.BUSINESS ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
                        >
                            Business
                        </button>
                        <button 
                            onClick={() => setSelectedType(TripType.PERSONAL)}
                            className={`flex-1 py-2 rounded-full text-sm font-semibold transition-all ${selectedType === TripType.PERSONAL ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
                        >
                            Personal
                        </button>
                    </div>
                    <button 
                        onClick={handleStart}
                        className="w-full max-w-xs bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center space-x-2"
                    >
                        <Play fill="currentColor" />
                        <span>Start Tracking</span>
                    </button>
                </>
            ) : (
                <button 
                    onClick={handleStop}
                    className="w-full max-w-xs bg-red-500 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:bg-red-600 active:scale-95 transition-all flex items-center justify-center space-x-2 animate-pulse"
                >
                    <Square fill="currentColor" />
                    <span>Stop Trip</span>
                </button>
            )}
        </div>

        {gpsError && (
            <div className="flex items-center space-x-2 text-red-500 bg-red-50 px-4 py-2 rounded-lg text-sm">
                <AlertTriangle size={16} />
                <span>{gpsError}</span>
            </div>
        )}
        </div>

        {/* Post-Trip Modal */}
        {showSummaryModal && pendingTrip && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl scale-100 flex flex-col max-h-[90vh]">
                    <div className="text-center mb-6">
                        <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Check size={24} strokeWidth={3} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900">Trip Completed!</h2>
                        <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide mt-2 ${pendingTrip.type === TripType.BUSINESS ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                            {pendingTrip.type}
                        </div>
                        <p className="text-slate-500 text-sm mt-2">Review details and add notes.</p>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-4 grid grid-cols-2 gap-4 mb-6">
                        <div>
                            <div className="text-xs text-slate-400 uppercase font-semibold mb-1 flex items-center">
                                <MapPin size={10} className="mr-1" /> Distance
                            </div>
                            <div className="text-lg font-bold text-slate-800">
                                {formatDistance(pendingTrip.distance, settings.unit)} <span className="text-xs font-normal text-slate-500">{settings.unit}</span>
                            </div>
                        </div>
                         <div>
                            <div className="text-xs text-slate-400 uppercase font-semibold mb-1 flex items-center">
                                <Clock size={10} className="mr-1" /> Duration
                            </div>
                            <div className="text-lg font-bold text-slate-800">
                                {pendingTrip.endTime && formatDuration(pendingTrip.endTime - pendingTrip.startTime)}
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 min-h-0 flex flex-col mb-6">
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-sm font-semibold text-slate-700">Trip Notes</label>
                            <button 
                                onClick={addBulletPoint}
                                className="text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded-md transition-colors flex items-center"
                            >
                                <List size={12} className="mr-1" /> Add Bullet
                            </button>
                        </div>
                        <textarea
                            value={tripNotes}
                            onChange={(e) => setTripNotes(e.target.value)}
                            placeholder="Add details about this trip (e.g. Client meeting, Site inspection)..."
                            className="w-full flex-1 p-3 bg-white border border-slate-200 rounded-xl text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                            autoFocus
                        />
                    </div>

                    <button 
                        onClick={handleSaveTrip}
                        className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold text-lg shadow-lg hover:bg-slate-800 transition-all flex items-center justify-center"
                    >
                        Save Trip
                    </button>
                </div>
            </div>
        )}
    </>
  );
};

export default Tracker;