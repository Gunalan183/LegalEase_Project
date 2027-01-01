import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  Save,
  Info,
  CheckCircle,
  CalendarClock,
  Loader2,
  Palmtree,
  Globe,
  Coffee
} from 'lucide-react';
import { getMyProfile, updateProfile } from '../../services/lawyerService';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const TIMEZONES = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Australia/Sydney',
  'UTC'
];

const LawyerAvailability = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [acceptingAppointments, setAcceptingAppointments] = useState(true);
  const [selectedDays, setSelectedDays] = useState(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
  const [timeSlots, setTimeSlots] = useState([{ start: '09:00', end: '17:00' }]);
  const [slotDuration, setSlotDuration] = useState(30);
  const [bufferMinutes, setBufferMinutes] = useState(0);
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [holidays, setHolidays] = useState([]);
  const [newHoliday, setNewHoliday] = useState('');
  const [newHolidayReason, setNewHolidayReason] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getMyProfile();
        const lawyer = res.data?.lawyer;
        const avail = lawyer?.availability || {};
        setAcceptingAppointments(lawyer?.isAvailableForAppointment !== false);
        if (avail.days?.length) setSelectedDays(avail.days);
        if (avail.timeSlots?.length) setTimeSlots(avail.timeSlots);
        if (avail.slotDuration) setSlotDuration(avail.slotDuration);
        if (avail.bufferMinutes !== undefined) setBufferMinutes(avail.bufferMinutes);
        if (avail.timezone) setTimezone(avail.timezone);
        if (avail.unavailableDates?.length) {
          setHolidays(avail.unavailableDates.map(u => ({
            date: u.date ? String(u.date).slice(0, 10) : '',
            reason: u.reason || 'Unavailable'
          })).filter(u => u.date));
        }
      } catch (error) {
        toast.error(error.message || 'Failed to load availability settings');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const toggleDay = (day) => {
    setSelectedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const addTimeSlot = () => {
    setTimeSlots([...timeSlots, { start: '09:00', end: '17:00' }]);
  };

  const removeTimeSlot = (index) => {
    if (timeSlots.length > 1) {
      setTimeSlots(timeSlots.filter((_, i) => i !== index));
    } else {
      toast.error('At least one time slot is required');
    }
  };

  const updateTimeSlot = (index, field, value) => {
    const updated = [...timeSlots];
    updated[index][field] = value;
    setTimeSlots(updated);
  };

  const addHoliday = () => {
    if (!newHoliday) {
      toast.error('Please select a date');
      return;
    }
    if (holidays.some(h => h.date === newHoliday)) {
      toast.error('This date is already blocked');
      return;
    }
    setHolidays([...holidays, { date: newHoliday, reason: newHolidayReason.trim() || 'Unavailable' }]);
    setNewHoliday('');
    setNewHolidayReason('');
  };

  const removeHoliday = (index) => {
    setHolidays(holidays.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    // Validation
    if (selectedDays.length === 0) {
      toast.error('Please select at least one day');
      return;
    }

    if (timeSlots.some(slot => !slot.start || !slot.end)) {
      toast.error('Please fill all time slots');
      return;
    }

    if (timeSlots.some(slot => slot.start >= slot.end)) {
      toast.error('End time must be after start time');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        isAvailableForAppointment: acceptingAppointments,
        availability: {
          days: selectedDays,
          timeSlots,
          slotDuration,
          bufferMinutes,
          timezone,
          unavailableDates: holidays.map(h => ({ date: h.date, reason: h.reason }))
        }
      });
      toast.success('Availability settings saved successfully!');
    } catch (error) {
      toast.error(error.message || 'Failed to save availability settings');
    } finally {
      setSaving(false);
    }
  };

  const cardClass = 'bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6';
  const cardTitleClass = 'text-base font-bold text-navy-900 flex items-center gap-2';
  const fieldClass =
    'w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-slate-50/60 text-slate-900 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white';

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-navy-700 mb-3" />
        <p className="text-slate-500">Loading availability settings...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white px-6 py-6 sm:px-10 sm:py-8 mb-8 shadow-xl shadow-navy-900/20">
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-gold-500/15 blur-3xl" />
          <div className="absolute -bottom-20 left-1/4 w-56 h-56 rounded-full bg-white/5 blur-3xl" />

          <div className="relative flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gold-500 flex items-center justify-center shadow-lg shadow-gold-500/30 flex-shrink-0">
              <CalendarClock className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Availability Settings</h1>
              <p className="text-navy-100/80 text-sm mt-1">Manage your consultation schedule, buffers and holidays</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Feature summary */}
          <div className="rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 p-5 sm:p-6 text-white shadow-lg shadow-emerald-500/20">
            <div className="flex items-start gap-4">
              <Calendar className="w-8 h-8 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-lg font-bold mb-1">Advanced Scheduling</h3>
                <p className="text-emerald-100 text-sm">
                  Your weekly pattern repeats automatically. Bookable slots are generated from your working hours,
                  consultation duration and buffer time — holidays and past slots are excluded automatically.
                </p>
              </div>
            </div>
          </div>

          {/* Appointment Status */}
          <div className={cardClass}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className={cardTitleClass}>
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                  Accepting Appointments
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {acceptingAppointments
                    ? 'You are currently accepting new appointment requests'
                    : 'You are not accepting new appointments'}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                <input
                  type="checkbox"
                  checked={acceptingAppointments}
                  onChange={(e) => setAcceptingAppointments(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-gold-400/40 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-navy-700"></div>
              </label>
            </div>
          </div>

          {/* Working Days */}
          <div className={cardClass}>
            <h2 className={cardTitleClass}>
              <Calendar className="w-5 h-5 text-navy-700" />
              Working Days
              <span className="ml-2 text-xs font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">recurring weekly</span>
            </h2>
            <div className="flex flex-wrap gap-2.5 mt-4">
              {DAYS.map((day) => {
                const selected = selectedDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition-all border-2 ${
                      selected
                        ? 'bg-navy-800 border-navy-800 text-white shadow-md shadow-navy-900/20'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <p className="text-sm text-slate-500 mt-4">
              Selected days: {selectedDays.length > 0 ? selectedDays.join(', ') : 'None'}
            </p>
          </div>

          {/* Time Slots */}
          <div className={cardClass}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={cardTitleClass}>
                <Clock className="w-5 h-5 text-navy-700" />
                Working Hours
              </h2>
              <button
                onClick={addTimeSlot}
                className="inline-flex items-center gap-2 px-4 py-2 bg-navy-800 hover:bg-navy-900 text-white rounded-xl transition text-sm font-semibold shadow-md shadow-navy-900/20"
              >
                <Plus className="w-4 h-4" />
                Add Window
              </button>
            </div>

            <div className="space-y-4">
              {timeSlots.map((slot, index) => (
                <div key={index} className="flex items-end gap-4 p-4 bg-slate-50/70 border border-slate-100 rounded-xl">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Start Time
                      </label>
                      <input
                        type="time"
                        value={slot.start}
                        onChange={(e) => updateTimeSlot(index, 'start', e.target.value)}
                        className={fieldClass}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        End Time
                      </label>
                      <input
                        type="time"
                        value={slot.end}
                        onChange={(e) => updateTimeSlot(index, 'end', e.target.value)}
                        className={fieldClass}
                      />
                    </div>
                  </div>
                  {timeSlots.length > 1 && (
                    <button
                      onClick={() => removeTimeSlot(index)}
                      className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition flex-shrink-0"
                      title="Remove window"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-500 mt-4">
              Add multiple windows for split shifts (e.g. 9–12 and 14–17).
            </p>
          </div>

          {/* Duration + Buffer + Timezone */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className={cardClass}>
              <h2 className={cardTitleClass}>
                <Clock className="w-5 h-5 text-navy-700" />
                Duration
              </h2>
              <div className="mt-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">Per consultation</label>
                <select
                  value={slotDuration}
                  onChange={(e) => setSlotDuration(Number(e.target.value))}
                  className={`${fieldClass} cursor-pointer`}
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>1 hour</option>
                  <option value={90}>1.5 hours</option>
                  <option value={120}>2 hours</option>
                </select>
              </div>
            </div>

            <div className={cardClass}>
              <h2 className={cardTitleClass}>
                <Coffee className="w-5 h-5 text-navy-700" />
                Buffer Time
              </h2>
              <div className="mt-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">Between appointments</label>
                <select
                  value={bufferMinutes}
                  onChange={(e) => setBufferMinutes(Number(e.target.value))}
                  className={`${fieldClass} cursor-pointer`}
                >
                  <option value={0}>No buffer</option>
                  <option value={5}>5 minutes</option>
                  <option value={10}>10 minutes</option>
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={60}>1 hour</option>
                </select>
                <p className="text-xs text-slate-500 mt-2">Break kept free after each booking</p>
              </div>
            </div>

            <div className={cardClass}>
              <h2 className={cardTitleClass}>
                <Globe className="w-5 h-5 text-navy-700" />
                Time Zone
              </h2>
              <div className="mt-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">Your timezone</label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className={`${fieldClass} cursor-pointer`}
                >
                  {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz.replace('_', ' ')}</option>)}
                </select>
                <p className="text-xs text-slate-500 mt-2">Used for "today" slot filtering</p>
              </div>
            </div>
          </div>

          {/* Holidays / Unavailable dates */}
          <div className={cardClass}>
            <h2 className={cardTitleClass}>
              <Palmtree className="w-5 h-5 text-navy-700" />
              Holidays &amp; Unavailable Dates
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Block specific dates (vacations, court holidays). No slots will be generated on these days.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <input
                type="date"
                value={newHoliday}
                onChange={(e) => setNewHoliday(e.target.value)}
                className={`${fieldClass} sm:max-w-[180px]`}
              />
              <input
                type="text"
                value={newHolidayReason}
                onChange={(e) => setNewHolidayReason(e.target.value)}
                placeholder="Reason (e.g. Vacation, Court holiday)"
                className={fieldClass}
              />
              <button
                onClick={addHoliday}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-navy-800 hover:bg-navy-900 text-white rounded-xl text-sm font-semibold transition shadow-md shadow-navy-900/20 flex-shrink-0"
              >
                <Plus className="w-4 h-4" />
                Block Date
              </button>
            </div>

            {holidays.length > 0 && (
              <div className="mt-4 space-y-2">
                {holidays.map((h, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <Calendar className="w-4 h-4 text-red-500 flex-shrink-0" />
                      <span className="text-sm font-semibold text-navy-900">
                        {new Date(h.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span className="text-xs text-slate-500 truncate">{h.reason}</span>
                    </div>
                    <button
                      onClick={() => removeHoliday(i)}
                      className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg transition flex-shrink-0"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-1">How scheduling works</p>
              <p>
                Clients see bookable slots generated automatically from your working days, hours,
                {` ${slotDuration}-minute`} duration{bufferMinutes > 0 ? ` and ${bufferMinutes}-minute buffer` : ''}.
                Existing bookings, holidays and past times are excluded in real time — no manual slot management needed.
              </p>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-8 py-3 bg-navy-800 hover:bg-navy-900 text-white rounded-xl font-semibold transition-all shadow-lg shadow-navy-900/25 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Save Availability</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LawyerAvailability;
