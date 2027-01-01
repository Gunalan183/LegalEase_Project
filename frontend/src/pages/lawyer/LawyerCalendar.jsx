import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock,
  Video,
  Phone,
  MapPin,
  Loader2
} from 'lucide-react';
import { getAppointments } from '../../services/appointmentService';
import toast from 'react-hot-toast';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const statusStyles = {
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  confirmed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  completed: 'bg-blue-100 text-blue-800 border-blue-200',
  cancelled: 'bg-red-100 text-red-700 border-red-200',
  rejected: 'bg-red-100 text-red-700 border-red-200'
};

const modeIcon = (type) => {
  const t = (type || '').toLowerCase();
  if (t.includes('video')) return Video;
  if (t.includes('phone')) return Phone;
  return MapPin;
};

const LawyerCalendar = () => {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(today);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getAppointments({ limit: 200 });
        setAppointments(res.data?.appointments || []);
      } catch (error) {
        toast.error(error.message || 'Failed to load appointments');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Appointments keyed by 'YYYY-MM-DD'
  const byDate = useMemo(() => {
    const map = {};
    for (const apt of appointments) {
      const key = new Date(apt.appointmentDate).toISOString().slice(0, 10);
      (map[key] = map[key] || []).push(apt);
    }
    for (const k of Object.keys(map)) {
      map[k].sort((a, b) => (a.timeSlot?.start || '').localeCompare(b.timeSlot?.start || ''));
    }
    return map;
  }, [appointments]);

  // Calendar grid cells
  const cells = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrev = new Date(year, month, 0).getDate();

    const arr = [];
    // leading days from previous month
    for (let i = firstDay - 1; i >= 0; i--) {
      arr.push({ date: new Date(year, month - 1, daysInPrev - i), outside: true });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      arr.push({ date: new Date(year, month, d), outside: false });
    }
    // trailing days
    let next = 1;
    while (arr.length % 7 !== 0) {
      arr.push({ date: new Date(year, month + 1, next), outside: true });
      next++;
    }
    return arr;
  }, [viewDate]);

  const dateKey = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const isToday = (d) => d.toDateString() === today.toDateString();
  const isSelected = (d) => d.toDateString() === selectedDate.toDateString();

  const selectedKey = dateKey(selectedDate);
  const selectedAppts = byDate[selectedKey] || [];
  const monthApptCount = useMemo(() => {
    const prefix = `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, '0')}`;
    return Object.keys(byDate).filter(k => k.startsWith(prefix)).reduce((n, k) => n + byDate[k].length, 0);
  }, [byDate, viewDate]);

  const goMonth = (delta) => {
    setViewDate(prev => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const goToday = () => {
    setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(new Date(today));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 px-6 py-6 sm:px-10 sm:py-8 shadow-xl shadow-navy-900/20">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gold-500 flex items-center justify-center shadow-lg shadow-gold-500/30 flex-shrink-0">
              <CalendarDays className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Calendar</h1>
              <p className="text-navy-100/80 text-sm mt-1">
                {MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()} · {monthApptCount} appointment{monthApptCount === 1 ? '' : 's'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-navy-900/5 overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
          <h2 className="text-xl font-bold text-navy-900">
            {MONTHS[viewDate.getMonth()]} <span className="text-slate-400 font-semibold">{viewDate.getFullYear()}</span>
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={goToday}
              className="px-4 py-2 text-sm font-semibold text-navy-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
            >
              Today
            </button>
            <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden">
              <button onClick={() => goMonth(-1)} className="p-2 hover:bg-slate-100 text-navy-800 transition" aria-label="Previous month">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="w-px h-6 bg-slate-200" />
              <button onClick={() => goMonth(1)} className="p-2 hover:bg-slate-100 text-navy-800 transition" aria-label="Next month">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 px-5 py-3 border-b border-slate-100 bg-slate-50/50 text-xs font-medium text-slate-500">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Pending</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Confirmed</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Completed</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-400" /> Cancelled/Rejected</span>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-navy-700 mb-4" />
            <p className="text-slate-500">Loading calendar...</p>
          </div>
        ) : (
          <div className="grid grid-cols-7">
            {WEEKDAYS.map((d) => (
              <div key={d} className="px-2 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 bg-slate-50/50">
                {d}
              </div>
            ))}
            {cells.map(({ date, outside }, i) => {
              const key = dateKey(date);
              const dayAppts = byDate[key] || [];
              const todayCell = isToday(date);
              const selectedCell = isSelected(date);

              return (
                <button
                  key={i}
                  onClick={() => setSelectedDate(date)}
                  className={`min-h-[88px] sm:min-h-[110px] text-left p-1.5 sm:p-2 border-b border-r border-slate-100 transition relative flex flex-col gap-1 ${
                    outside ? 'bg-slate-50/40' : 'bg-white hover:bg-navy-50/50'
                  } ${selectedCell ? 'bg-navy-50 ring-2 ring-inset ring-navy-700 z-10' : ''}`}
                >
                  <span
                    className={`self-start w-7 h-7 flex items-center justify-center rounded-full text-sm font-semibold ${
                      todayCell
                        ? 'bg-navy-800 text-white'
                        : outside
                          ? 'text-slate-300'
                          : 'text-navy-900'
                    }`}
                  >
                    {date.getDate()}
                  </span>
                  <div className="flex-1 overflow-hidden space-y-1">
                    {dayAppts.slice(0, 3).map((apt) => (
                      <div
                        key={apt._id}
                        className={`hidden sm:block truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold border ${statusStyles[apt.status] || statusStyles.pending}`}
                      >
                        {apt.timeSlot?.start} {apt.clientId?.fullName?.split(' ')[0] || 'Client'}
                      </div>
                    ))}
                    {dayAppts.length > 3 && (
                      <span className="hidden sm:block text-[10px] font-semibold text-slate-400 px-1">
                        +{dayAppts.length - 3} more
                      </span>
                    )}
                    {/* mobile dots */}
                    <div className="flex sm:hidden gap-1 flex-wrap">
                      {dayAppts.slice(0, 4).map((apt) => (
                        <span
                          key={apt._id}
                          className={`w-1.5 h-1.5 rounded-full ${
                            apt.status === 'confirmed' ? 'bg-emerald-500' :
                            apt.status === 'pending' ? 'bg-amber-500' :
                            apt.status === 'completed' ? 'bg-blue-500' : 'bg-red-400'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected day agenda */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-navy-900/5 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy-900">
            {selectedDate.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </h2>
          <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
            {selectedAppts.length} appointment{selectedAppts.length === 1 ? '' : 's'}
          </span>
        </div>

        {selectedAppts.length === 0 ? (
          <div className="py-14 text-center">
            <CalendarDays className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No appointments on this day</p>
            <p className="text-sm text-slate-400 mt-1">Select another date to view its schedule</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {selectedAppts.map((apt) => {
              const ModeIcon = modeIcon(apt.consultationType);
              return (
                <div key={apt._id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-slate-50/60 transition">
                  <div className="flex items-center gap-3 sm:w-44 flex-shrink-0">
                    <div className="w-10 h-10 rounded-xl bg-navy-800 text-white flex items-center justify-center flex-shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-navy-900 text-sm">{apt.timeSlot?.start} – {apt.timeSlot?.end}</p>
                      <p className="text-xs text-slate-400">{apt.consultationType}</p>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {apt.clientId?.fullName?.charAt(0)?.toUpperCase() || 'C'}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-navy-900 text-sm truncate flex items-center gap-1.5">
                        {apt.clientId?.fullName || 'Client'}
                        <ModeIcon className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      </p>
                      <p className="text-xs text-slate-500 truncate">{apt.reason}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusStyles[apt.status] || statusStyles.pending}`}>
                      {apt.status}
                    </span>
                    <Link
                      to="/lawyer/appointments"
                      className="text-xs font-semibold text-navy-700 hover:text-navy-900 transition"
                    >
                      Manage →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default LawyerCalendar;
