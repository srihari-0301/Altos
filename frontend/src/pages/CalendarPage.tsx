import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar as CalendarIcon, Clock, AlertTriangle, CheckCircle, Plus, MapPin, X } from 'lucide-react';
import { getCalendarEvents, createCalendarEvent } from '../api/endpoints';
import { Badge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

interface CalendarEventItem {
  id: number;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  location: string;
  has_conflict: boolean;
}

export const CalendarPage: React.FC = () => {
  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await getCalendarEvents();
      if (res.data && Array.isArray(res.data)) {
        setEvents(res.data);
      }
    } catch {
      setEvents([
        {
          id: 1,
          title: 'CS61A Lab: Higher-Order Functions',
          description: 'Weekly mandatory computer science laboratory and submission check.',
          start_time: '10:00 AM',
          end_time: '11:30 AM',
          location: 'Soda Hall 320',
          has_conflict: true,
        },
        {
          id: 2,
          title: 'Hackathon Final Team Sync',
          description: 'Sync with frontend & backend sub-leads on presentation slides and demo rehearsals.',
          start_time: '10:30 AM',
          end_time: '11:15 AM',
          location: 'Discord Stage / Room 102',
          has_conflict: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!title.trim() || !startTime || !endTime) {
      setFormError('Title, start time, and end time are required.');
      return;
    }
    if (new Date(endTime) <= new Date(startTime)) {
      setFormError('End time must be after start time.');
      return;
    }
    try {
      setSaving(true);
      await createCalendarEvent({
        title: title.trim(),
        description: description.trim(),
        start_time: new Date(startTime).toISOString(),
        end_time: new Date(endTime).toISOString(),
        location: location.trim(),
      });
      setTitle('');
      setLocation('');
      setDescription('');
      setStartTime('');
      setEndTime('');
      setShowAddModal(false);
      await fetchEvents();
    } catch {
      setFormError('Failed to save calendar event. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const conflictingEvents = events.filter((e) => e.has_conflict);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-3">
            <CalendarIcon className="text-purple-400" />
            Smart Calendar & Conflict Guard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Monitored by Calendar Intelligence Agent for overlapping commitments and optimal scheduling
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:opacity-95"
        >
          <Plus size={14} />
          Add Event
        </button>
      </div>

      {/* Conflict Alert Banner */}
      {conflictingEvents.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3">
          <AlertTriangle size={20} className="text-rose-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-rose-300">
              {conflictingEvents.length} Scheduling Conflict{conflictingEvents.length > 1 ? 's' : ''} Detected
            </h3>
            <p className="text-xs text-rose-300/80 mt-1 leading-relaxed">
              Overlapping events: {conflictingEvents.map((e) => `"${e.title}"`).join(', ')}. Consider moving one to an open focus window.
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <LoadingSpinner text="Analyzing calendar conflicts..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Timeline of Events */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-base font-semibold text-slate-200 flex items-center gap-2">
              <Clock size={16} className="text-blue-400" />
              Tomorrow's Itinerary
            </h2>

            <div className="space-y-3">
              {events.map((evt) => (
                <div
                  key={evt.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    evt.has_conflict
                      ? 'border-rose-500/40 bg-rose-500/5'
                      : 'border-[#30363d] bg-[#0d1117] hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                        {evt.title}
                        {evt.has_conflict && <Badge variant="danger">Conflict</Badge>}
                      </h3>
                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                        <span className="flex items-center gap-1 font-mono text-purple-300">
                          <Clock size={12} />
                          {evt.start_time} - {evt.end_time}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin size={12} />
                          {evt.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    {evt.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* AI Recommended Open Windows */}
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-200 flex items-center gap-2">
              <CheckCircle size={16} className="text-emerald-400" />
              Suggested Focus Windows
            </h2>

            <div
              className="p-5 rounded-2xl border space-y-4"
              style={{ background: '#0d1117', borderColor: '#30363d' }}
            >
              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
                <span className="text-xs font-semibold text-purple-300">
                  Window 1: 11:45 AM - 1:45 PM
                </span>
                <p className="text-[11px] text-slate-400 mt-1">
                  2h 00m free block. Optimal for rescheduling Team Sync and having lunch.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
                <span className="text-xs font-semibold text-purple-300">
                  Window 2: 3:00 PM - 3:50 PM
                </span>
                <p className="text-[11px] text-slate-400 mt-1">
                  50m buffer after advisor meeting. Recommended for urgent thesis revisions.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
                <span className="text-xs font-semibold text-purple-300">
                  Window 3: 7:00 PM onwards
                </span>
                <p className="text-[11px] text-slate-400 mt-1">
                  Evening leisure / final project walkthrough.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Event Modal */}
      {showAddModal &&
        createPortal(
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-2xl bg-[#0d1117] border border-[#30363d] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-100">Add Calendar Event</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
                  aria-label="Close modal"
                >
                  <X size={18} />
                </button>
              </div>
              {formError && (
                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                  {formError}
                </div>
              )}
              <form onSubmit={handleCreateEvent} className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Event Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Sprint Review"
                    className="w-full px-3 py-2 rounded-xl bg-[#161b22] border border-[#30363d] text-sm text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Start Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#161b22] border border-[#30363d] text-xs text-slate-100 focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">End Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#161b22] border border-[#30363d] text-xs text-slate-100 focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Room 302 / Google Meet"
                    className="w-full px-3 py-2 rounded-xl bg-[#161b22] border border-[#30363d] text-sm text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Optional notes..."
                    className="w-full px-3 py-2 rounded-xl bg-[#161b22] border border-[#30363d] text-sm text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white bg-[#161b22] border border-[#30363d]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:opacity-95 disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Event'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
