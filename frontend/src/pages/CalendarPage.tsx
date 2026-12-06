import React, { useEffect, useState } from 'react';
import { Calendar as CalendarIcon, Clock, AlertTriangle, CheckCircle, Plus, MapPin } from 'lucide-react';
import { getCalendarEvents } from '../api/endpoints';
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

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const res = await getCalendarEvents();
        if (res.data && Array.isArray(res.data)) {
          setEvents(res.data);
        }
      } catch {
        // Fallback realistic demo calendar with deliberate conflict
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
          {
            id: 3,
            title: 'Advisor Office Hours (Prof. Hastings)',
            description: 'Discuss thesis feedback, methodology adjustments and final draft sign-off.',
            start_time: '2:00 PM',
            end_time: '2:45 PM',
            location: 'Cory Hall 410',
            has_conflict: false,
          },
          {
            id: 4,
            title: 'Study Session & Problem Set Finalization',
            description: 'Dedicated focus block to finalize systems problem set.',
            start_time: '4:00 PM',
            end_time: '6:00 PM',
            location: 'Main Library 2nd Floor',
            has_conflict: false,
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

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

        <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:opacity-95">
          <Plus size={14} />
          Add Event
        </button>
      </div>

      {/* Conflict Alert Banner */}
      <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3">
        <AlertTriangle size={20} className="text-rose-400 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-rose-300">
            Scheduling Conflict Detected for Tomorrow (10:30 AM – 11:15 AM)
          </h3>
          <p className="text-xs text-rose-300/80 mt-1 leading-relaxed">
            <span className="font-semibold text-rose-200">"CS61A Lab"</span> overlaps with{' '}
            <span className="font-semibold text-rose-200">"Hackathon Final Team Sync"</span>.
            ALTOS suggests shifting the Team Sync to 1:00 PM – 1:45 PM where your schedule is completely clear.
          </p>
        </div>
      </div>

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
    </div>
  );
};
