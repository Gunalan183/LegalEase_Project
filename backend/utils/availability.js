import Appointment from '../models/Appointment.js';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const toMinutes = (hhmm) => {
  const [h, m] = String(hhmm || '0:0').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

const toHHMM = (mins) => {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

/** Get current date/time parts in the lawyer's timezone */
const nowInTimezone = (tz) => {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'long'
    }).formatToParts(new Date());
    const get = (t) => parts.find(p => p.type === t)?.value;
    return {
      dateStr: `${get('year')}-${get('month')}-${get('day')}`,
      minutes: parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10),
      weekday: get('weekday')
    };
  } catch {
    const n = new Date();
    return {
      dateStr: n.toISOString().slice(0, 10),
      minutes: n.getHours() * 60 + n.getMinutes(),
      weekday: DAY_NAMES[n.getDay()]
    };
  }
};

/**
 * Compute bookable slots for a lawyer on a given date ('YYYY-MM-DD', lawyer-local).
 * Applies: recurring weekly pattern, slot duration, buffer times,
 * existing bookings, holidays/unavailable dates, and past-time filtering.
 *
 * @param {Object} lawyer - Lawyer document
 * @param {String} lawyerUserId - User id used in Appointment.lawyerId
 * @param {String} dateStr - 'YYYY-MM-DD'
 * @returns {Promise<Array>} [{ start, end, available: true }]
 */
export const computeAvailableSlots = async (lawyer, lawyerUserId, dateStr) => {
  const avail = lawyer?.availability || {};
  const empty = [];

  if (!lawyer || lawyer.isAvailableForAppointment === false) return empty;
  if (!avail.days?.length || !avail.timeSlots?.length) return empty;

  // Validate date format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return empty;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dayIndex = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const weekday = DAY_NAMES[dayIndex];

  // Recurring weekly pattern
  if (!avail.days.includes(weekday)) return empty;

  // Holiday / vacation blocks
  const blocked = (avail.unavailableDates || []).some(u => {
    if (!u?.date) return false;
    const ud = new Date(u.date);
    return `${ud.getUTCFullYear()}-${String(ud.getUTCMonth() + 1).padStart(2, '0')}-${String(ud.getUTCDate()).padStart(2, '0')}` === dateStr;
  });
  if (blocked) return empty;

  const duration = avail.slotDuration || 30;
  const buffer = avail.bufferMinutes || 0;
  const tz = avail.timezone || 'Asia/Kolkata';

  // Existing bookings on this date (appointments store UTC-midnight dates)
  const dayStart = new Date(Date.UTC(y, m - 1, d));
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
  const bookings = await Appointment.find({
    lawyerId: lawyerUserId,
    appointmentDate: { $gte: dayStart, $lt: dayEnd },
    status: { $in: ['pending', 'confirmed'] }
  }).select('timeSlot');

  // Busy intervals in minutes: [start, end + buffer)
  const busy = bookings
    .map(b => ({
      start: toMinutes(b.timeSlot?.start),
      end: toMinutes(b.timeSlot?.end) + buffer
    }))
    .filter(b => b.end > b.start);

  // If the requested date is today (lawyer tz), drop past slots
  const now = nowInTimezone(tz);
  const isToday = now.dateStr === dateStr;

  const slots = [];
  for (const window of avail.timeSlots) {
    const wStart = toMinutes(window.start);
    const wEnd = toMinutes(window.end);
    for (let s = wStart; s + duration <= wEnd; s += duration) {
      if (isToday && s <= now.minutes) continue;
      const e = s + duration;
      const conflicts = busy.some(b => s < b.end && e > b.start);
      if (!conflicts) {
        slots.push({ start: toHHMM(s), end: toHHMM(e), available: true });
      }
    }
  }

  return slots.sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
};
