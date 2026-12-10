import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { 
  Calendar, 
  Clock, 
  Plus, 
  Trash2, 
  Save,
  Info,
  CheckCircle 
} from 'lucide-react';
import api from '../../services/api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const LawyerAvailability = () => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [acceptingAppointments, setAcceptingAppointments] = useState(true);
  const [selectedDays, setSelectedDays] = useState(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
  const [timeSlots, setTimeSlots] = useState([
    { start: '09:00', end: '12:00' },
    { start: '14:00', end: '17:00' }
  ]);
  const [slotDuration, setSlotDuration] = useState(30); // minutes
  const [breakTime, setBreakTime] = useState({ start: '12:00', end: '14:00' });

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
      // In a real app, this would call the API
      // await api.put('/lawyers/availability', { ... });
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success('Availability settings saved successfully!');
    } catch (error) {
      toast.error('Failed to save availability settings');
      console.error('Error saving availability:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Availability Settings</h1>
          <p className="text-gray-600">Manage your consultation schedule and working hours</p>
        </div>

        {/* Coming Soon Banner */}
        <div className="mb-6 bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
          <div className="flex items-start gap-4">
            <Calendar className="w-8 h-8 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="text-xl font-bold mb-2">Advanced Scheduling System</h3>
              <p className="text-green-100 mb-4">
                Full calendar integration with automatic booking, buffer times, and holiday management coming in Phase 7!
              </p>
              <div className="bg-white/20 rounded-lg p-4">
                <p className="font-semibold mb-2">Planned Features:</p>
                <ul className="text-sm space-y-1 text-green-100">
                  <li>• Real-time calendar synchronization</li>
                  <li>• Automated appointment confirmations</li>
                  <li>• Holiday and vacation management</li>
                  <li>• Multiple time zone support</li>
                  <li>• Recurring availability patterns</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Appointment Status */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-1">Accepting Appointments</h2>
                <p className="text-sm text-gray-600">
                  {acceptingAppointments 
                    ? 'You are currently accepting new appointment requests' 
                    : 'You are not accepting new appointments'}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptingAppointments}
                  onChange={(e) => setAcceptingAppointments(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-navy-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-navy-600"></div>
              </label>
            </div>
          </div>

          {/* Working Days */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-navy-600" />
              Working Days
            </h2>
            <div className="flex flex-wrap gap-3">
              {DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-6 py-3 rounded-lg font-medium transition ${
                    selectedDays.includes(day)
                      ? 'bg-navy-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-4">
              Selected days: {selectedDays.length > 0 ? selectedDays.join(', ') : 'None'}
            </p>
          </div>

          {/* Time Slots */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-navy-600" />
                Time Slots
              </h2>
              <button
                onClick={addTimeSlot}
                className="inline-flex items-center gap-2 px-4 py-2 bg-navy-600 text-white rounded-lg hover:bg-navy-700 transition text-sm"
              >
                <Plus className="w-4 h-4" />
                Add Slot
              </button>
            </div>

            <div className="space-y-4">
              {timeSlots.map((slot, index) => (
                <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1 grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Start Time
                      </label>
                      <input
                        type="time"
                        value={slot.start}
                        onChange={(e) => updateTimeSlot(index, 'start', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        End Time
                      </label>
                      <input
                        type="time"
                        value={slot.end}
                        onChange={(e) => updateTimeSlot(index, 'end', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  {timeSlots.length > 1 && (
                    <button
                      onClick={() => removeTimeSlot(index)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Appointment Duration */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Consultation Duration</h2>
            <div className="max-w-xs">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Duration (minutes)
              </label>
              <select
                value={slotDuration}
                onChange={(e) => setSlotDuration(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-500 focus:border-transparent"
              >
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>1 hour</option>
                <option value={90}>1.5 hours</option>
                <option value={120}>2 hours</option>
              </select>
              <p className="text-sm text-gray-500 mt-2">
                Each consultation will be {slotDuration} minutes long
              </p>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-1">About Availability Settings</p>
              <p>
                Your availability settings help clients book consultations at times that work for you. 
                These settings are currently stored locally and will be integrated with your lawyer profile in the next phase.
              </p>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end gap-4">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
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
