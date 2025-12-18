import React, { useState, useEffect } from 'react';
import { Trip, AppSettings, TripType } from '../types';
import { getTrips, deleteTrip, updateTrip } from '../services/storageService';
import { formatDistance, formatDuration, downloadCSV } from '../utils/geo';
import { Trash2, FileText, MapPin, Briefcase, User, Pencil, Check, StickyNote } from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface HistoryProps {
  settings: AppSettings;
}

const History: React.FC<HistoryProps> = ({ settings }) => {
  const [trips, setTrips] = useState<Trip[]>([]);
  
  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = () => {
    setTrips(getTrips());
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this trip?')) {
      deleteTrip(id);
      loadTrips();
    }
  };

  const handleToggleType = (trip: Trip) => {
      const newType = trip.type === TripType.BUSINESS ? TripType.PERSONAL : TripType.BUSINESS;
      updateTrip({ ...trip, type: newType });
      loadTrips();
  };

  const handleExport = () => {
    const headers = "Date,Time,Type,Distance,Duration,Value,Notes\n";
    const rows = trips.map(t => {
      const distVal = parseFloat(formatDistance(t.distance, settings.unit));
      const value = (distVal * settings.mileageRate).toFixed(2);
      const date = new Date(t.startTime).toLocaleDateString();
      const time = new Date(t.startTime).toLocaleTimeString();
      const dur = t.endTime ? formatDuration(t.endTime - t.startTime) : 'N/A';
      const notes = (t.notes || '').replace(/"/g, '""');
      return `${date},${time},${t.type},${distVal},${dur},${value},"${notes}"`;
    }).join("\n");
    
    downloadCSV(headers + rows, `miletrack_export_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const startEditing = (trip: Trip) => {
    setEditingId(trip.id);
    setEditContent(trip.notes || '');
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditContent('');
  };

  const saveEditing = (trip: Trip) => {
    updateTrip({ ...trip, notes: editContent });
    loadTrips();
    setEditingId(null);
  };

  // Prepare Chart Data (Last 7 days)
  const chartData = trips.slice(0, 7).reverse().map(t => ({
      date: new Date(t.startTime).toLocaleDateString(undefined, {weekday: 'short'}),
      distance: parseFloat(formatDistance(t.distance, settings.unit))
  }));

  const totalValue = trips.reduce((acc, t) => {
      // Only count BUSINESS trips for deduction
      if (t.type !== TripType.BUSINESS) return acc;
      
      const dist = parseFloat(formatDistance(t.distance, settings.unit));
      return acc + (dist * settings.mileageRate);
  }, 0);

  return (
    <div className="space-y-6 pb-20">
      
      {/* Summary Card */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-lg">
          <div className="text-slate-400 text-sm font-medium mb-1">Potential Deduction (Biz)</div>
          <div className="text-4xl font-bold tracking-tight">
              {settings.currencySymbol}{totalValue.toFixed(2)}
          </div>
          <div className="mt-4 flex space-x-4">
               <button 
                  onClick={handleExport}
                  className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm transition-colors"
               >
                  <FileText size={16} />
                  <span>Export CSV</span>
               </button>
          </div>
      </div>

      {trips.length > 0 && (
          <div className="h-48 w-full bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
              <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                      <XAxis dataKey="date" tick={{fontSize: 10}} axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="distance" fill="#1e293b" radius={[4, 4, 0, 0]} />
                  </BarChart>
              </ResponsiveContainer>
          </div>
      )}

      {/* List */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 px-1">Recent Trips</h3>
        {trips.length === 0 ? (
            <div className="text-center py-10 text-slate-400">No trips recorded yet.</div>
        ) : (
            trips.map(trip => (
                <div key={trip.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 transition-all hover:shadow-md">
                    <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center space-x-3">
                            <button 
                                onClick={() => handleToggleType(trip)}
                                className={`p-2 rounded-full transition-colors cursor-pointer hover:opacity-80 ${trip.type === TripType.BUSINESS ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'}`}
                                title="Click to toggle type"
                            >
                                {trip.type === TripType.BUSINESS ? <Briefcase size={18} /> : <User size={18} />}
                            </button>
                            <div>
                                <div className="flex items-center space-x-2 mb-0.5">
                                    <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md ${trip.type === TripType.BUSINESS ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                        {trip.type}
                                    </span>
                                </div>
                                <div className="font-semibold text-slate-800 leading-tight">
                                    {new Date(trip.startTime).toLocaleDateString()}
                                </div>
                                <div className="text-xs text-slate-400">
                                    {new Date(trip.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                             <div className="font-bold text-lg text-slate-900">
                                {formatDistance(trip.distance, settings.unit)} <span className="text-xs font-normal text-slate-500">{settings.unit}</span>
                             </div>
                             {trip.type === TripType.BUSINESS && (
                                <div className="text-sm font-medium text-emerald-600">
                                    {settings.currencySymbol}
                                    {(parseFloat(formatDistance(trip.distance, settings.unit)) * settings.mileageRate).toFixed(2)}
                                </div>
                             )}
                        </div>
                    </div>

                    <div className="space-y-3 mt-4">
                        {/* User Notes Section */}
                        {editingId === trip.id ? (
                            <div className="bg-slate-50 p-3 rounded-lg border border-slate-300">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Editing Note</label>
                                <textarea
                                    value={editContent}
                                    onChange={(e) => setEditContent(e.target.value)}
                                    className="w-full bg-white p-2 text-sm text-slate-700 rounded border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-2"
                                    rows={3}
                                    placeholder="Add details about this trip..."
                                    autoFocus
                                />
                                <div className="flex justify-end space-x-2">
                                    <button onClick={cancelEditing} className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-200 rounded text-xs font-medium px-3">
                                        Cancel
                                    </button>
                                    <button onClick={() => saveEditing(trip)} className="p-1.5 bg-slate-900 text-white hover:bg-slate-800 rounded text-xs font-medium px-3 flex items-center space-x-1">
                                        <Check size={14} />
                                        <span>Save Note</span>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            trip.notes ? (
                                <div className="group relative bg-amber-50 p-3 rounded-lg border border-amber-100">
                                    <div className="flex items-start space-x-3">
                                        <StickyNote size={16} className="text-amber-500 mt-0.5 flex-shrink-0" />
                                        <div className="flex-1">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500/70 block mb-1">My Notes</span>
                                            <p className="text-sm text-amber-900 leading-relaxed whitespace-pre-wrap">
                                                {trip.notes}
                                            </p>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => startEditing(trip)}
                                        className="absolute top-2 right-2 text-amber-400 hover:text-amber-600 transition-colors p-1"
                                        title="Edit Note"
                                    >
                                        <Pencil size={14} />
                                    </button>
                                </div>
                            ) : (
                                <button 
                                    onClick={() => startEditing(trip)}
                                    className="w-full py-2 border border-dashed border-slate-200 rounded-lg text-xs text-slate-400 hover:text-slate-600 hover:border-slate-300 hover:bg-slate-50 transition-all flex items-center justify-center space-x-1"
                                >
                                    <Pencil size={12} />
                                    <span>Add personal note</span>
                                </button>
                            )
                        )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center">
                        <div className="text-xs text-slate-400 flex items-center space-x-1">
                            <MapPin size={12} />
                            <span>{trip.coordinates.length} points</span>
                        </div>
                        <button onClick={() => handleDelete(trip.id)} className="text-slate-400 hover:text-red-500 transition-colors" title="Delete Trip">
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>
            ))
        )}
      </div>
    </div>
  );
};

export default History;