import { useState } from 'react';
import toast from 'react-hot-toast';
import { TIME_SLOTS } from '../../data/mockData';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const LawyerAvailability = () => {
  const [days, setDays] = useState(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
  const [slots, setSlots] = useState(['10:00 AM', '03:00 PM']);
  const [open, setOpen] = useState(true);

  const toggle = (list, value, setter) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Availability</h1>
        <p className="text-gray-600">Control which days and slots clients can request.</p>
      </div>

      <div className="card space-y-4">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} />
          Accepting new appointments
        </label>
        <div>
          <p className="text-sm font-medium mb-2">Days</p>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((day) => (
              <button
                type="button"
                key={day}
                onClick={() => toggle(days, day, setDays)}
                className={`px-3 py-1 rounded-full text-sm ${days.includes(day) ? 'bg-navy-700 text-white' : 'bg-gray-100'}`}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-medium mb-2">Time slots</p>
          <div className="flex flex-wrap gap-2">
            {TIME_SLOTS.map((slot) => (
              <button
                type="button"
                key={slot}
                onClick={() => toggle(slots, slot, setSlots)}
                className={`px-3 py-1 rounded-full text-sm ${slots.includes(slot) ? 'bg-gold-500 text-navy-900' : 'bg-gray-100'}`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>
        <button className="btn-primary" onClick={() => toast.success('Availability saved')}>
          Save availability
        </button>
      </div>
    </div>
  );
};

export default LawyerAvailability;
