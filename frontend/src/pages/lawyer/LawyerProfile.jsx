import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/dashboard/StatusBadge';
import {
  createEmptyLawyerForm,
  getMyLawyerProfile,
  lawyerConstants,
  lawyerProfileToForm,
  saveLawyerProfile
} from '../../services/lawyerService';

const { SPECIALIZATIONS, CONSULTATION_MODES, DAYS, DOCUMENT_TYPES } = lawyerConstants;

const LawyerProfile = () => {
  const { user } = useAuth();
  const [form, setForm] = useState(() => createEmptyLawyerForm(user));
  const [verificationStatus, setVerificationStatus] = useState('pending');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await getMyLawyerProfile();
        setForm(lawyerProfileToForm(response.data?.lawyer, user));
        setVerificationStatus(response.data?.lawyer?.verificationStatus || 'pending');
        setVerificationNotes(response.data?.lawyer?.verificationNotes || '');
      } catch (error) {
        toast.error(error.response?.data?.message || 'Could not load lawyer profile');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user]);

  const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  const updateAddress = (field, value) =>
    setForm((prev) => ({ ...prev, officeAddress: { ...prev.officeAddress, [field]: value } }));
  const updateAvailability = (field, value) =>
    setForm((prev) => ({ ...prev, availability: { ...prev.availability, [field]: value } }));

  const toggleListValue = (list, value, setter) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const validate = () => {
    if (!form.barCouncilNumber.trim()) return 'Bar Council enrollment number is required';
    if (!form.specialization.length) return 'Select at least one specialization';
    if (form.experience === '' || Number(form.experience) < 0) return 'Enter valid years of experience';
    if (!form.officeAddress.street || !form.officeAddress.city || !form.officeAddress.state || !form.officeAddress.zipCode) {
      return 'Complete the office address';
    }
    if (form.consultationFee === '' || Number(form.consultationFee) < 0) return 'Enter a valid consultation fee';
    if (!form.consultationModes.length) return 'Select at least one consultation mode';
    if (!form.about.trim()) return 'Add a short professional summary';
    return null;
  };

  const submit = async (event) => {
    event.preventDefault();
    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }

    setSaving(true);
    try {
      const response = await saveLawyerProfile(form);
      setForm(lawyerProfileToForm(response.data?.lawyer, user));
      setVerificationStatus(response.data?.lawyer?.verificationStatus || 'pending');
      setVerificationNotes(response.data?.lawyer?.verificationNotes || '');
      toast.success('Profile submitted for verification');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save lawyer profile');
    } finally {
      setSaving(false);
    }
  };

  const updateEducation = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      education: prev.education.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const updateDocument = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      verificationDocuments: prev.verificationDocuments.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const updateTimeSlot = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        timeSlots: prev.availability.timeSlots.map((item, itemIndex) =>
          itemIndex === index ? { ...item, [field]: value } : item
        )
      }
    }));
  };

  if (loading) {
    return <div className="text-gray-600">Loading professional profile...</div>;
  }

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Professional profile</h1>
          <p className="text-gray-600">
            Complete your credentials and practice details for admin verification.
          </p>
        </div>
        <StatusBadge status={verificationStatus} />
      </div>

      {verificationStatus === 'rejected' && verificationNotes && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Verification feedback</p>
          <p className="mt-1">{verificationNotes}</p>
        </div>
      )}

      <form onSubmit={submit} className="space-y-6">
        <section className="card space-y-4">
          <h2 className="text-lg font-semibold text-navy-900">Account contact</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <input className="input-field" value={form.fullName} onChange={(e) => updateField('fullName', e.target.value)} placeholder="Full name" />
            <input className="input-field" value={form.phone} onChange={(e) => updateField('phone', e.target.value)} placeholder="Phone number" />
          </div>
        </section>

        <section className="card space-y-4">
          <h2 className="text-lg font-semibold text-navy-900">Credentials</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <input className="input-field" value={form.barCouncilNumber} onChange={(e) => updateField('barCouncilNumber', e.target.value)} placeholder="Bar Council enrollment number" />
            <input type="number" min="0" max="70" className="input-field" value={form.experience} onChange={(e) => updateField('experience', e.target.value)} placeholder="Years of experience" />
          </div>
          <div>
            <p className="text-sm font-medium mb-2">Specializations</p>
            <div className="flex flex-wrap gap-2">
              {SPECIALIZATIONS.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => toggleListValue(form.specialization, item, (value) => updateField('specialization', value))}
                  className={`px-3 py-1 rounded-full text-sm ${form.specialization.includes(item) ? 'bg-navy-700 text-white' : 'bg-gray-100'}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-navy-900">Education</h2>
            <button
              type="button"
              className="text-sm text-navy-700 flex items-center gap-1"
              onClick={() => updateField('education', [...form.education, { degree: '', institution: '', year: '' }])}
            >
              <Plus className="w-4 h-4" /> Add education
            </button>
          </div>
          {form.education.map((item, index) => (
            <div key={index} className="grid md:grid-cols-[1fr_1fr_120px_40px] gap-3 items-end">
              <input className="input-field" value={item.degree} onChange={(e) => updateEducation(index, 'degree', e.target.value)} placeholder="Degree" />
              <input className="input-field" value={item.institution} onChange={(e) => updateEducation(index, 'institution', e.target.value)} placeholder="Institution" />
              <input type="number" className="input-field" value={item.year} onChange={(e) => updateEducation(index, 'year', e.target.value)} placeholder="Year" />
              <button type="button" className="text-red-600 p-2" onClick={() => updateField('education', form.education.filter((_, itemIndex) => itemIndex !== index))}>
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </section>

        <section className="card space-y-4">
          <h2 className="text-lg font-semibold text-navy-900">Practice details</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <input className="input-field" value={form.officeAddress.street} onChange={(e) => updateAddress('street', e.target.value)} placeholder="Office street address" />
            <input className="input-field" value={form.officeAddress.city} onChange={(e) => updateAddress('city', e.target.value)} placeholder="City" />
            <input className="input-field" value={form.officeAddress.state} onChange={(e) => updateAddress('state', e.target.value)} placeholder="State" />
            <input className="input-field" value={form.officeAddress.zipCode} onChange={(e) => updateAddress('zipCode', e.target.value)} placeholder="ZIP code" />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <input type="number" min="0" className="input-field" value={form.consultationFee} onChange={(e) => updateField('consultationFee', e.target.value)} placeholder="Consultation fee" />
            <input className="input-field" value={form.languages.join(', ')} onChange={(e) => updateField('languages', e.target.value.split(',').map((item) => item.trim()).filter(Boolean))} placeholder="Languages, comma separated" />
          </div>
          <div>
            <p className="text-sm font-medium mb-2">Consultation modes</p>
            <div className="flex flex-wrap gap-2">
              {CONSULTATION_MODES.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => toggleListValue(form.consultationModes, item, (value) => updateField('consultationModes', value))}
                  className={`px-3 py-1 rounded-full text-sm ${form.consultationModes.includes(item) ? 'bg-gold-500 text-navy-900' : 'bg-gray-100'}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <textarea className="input-field min-h-[120px]" value={form.about} onChange={(e) => updateField('about', e.target.value)} placeholder="About your practice" />
        </section>

        <section className="card space-y-4">
          <h2 className="text-lg font-semibold text-navy-900">Availability preview</h2>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((day) => (
              <button
                type="button"
                key={day}
                onClick={() => toggleListValue(form.availability.days, day, (value) => updateAvailability('days', value))}
                className={`px-3 py-1 rounded-full text-sm ${form.availability.days.includes(day) ? 'bg-navy-700 text-white' : 'bg-gray-100'}`}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <input type="time" className="input-field" value={form.availability.timeSlots[0]?.start || ''} onChange={(e) => updateTimeSlot(0, 'start', e.target.value)} />
            <input type="time" className="input-field" value={form.availability.timeSlots[0]?.end || ''} onChange={(e) => updateTimeSlot(0, 'end', e.target.value)} />
          </div>
        </section>

        <section className="card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-navy-900">Verification documents</h2>
              <p className="text-sm text-gray-500">Provide links to certificates or uploaded credential files.</p>
            </div>
            <button
              type="button"
              className="text-sm text-navy-700 flex items-center gap-1"
              onClick={() => updateField('verificationDocuments', [...form.verificationDocuments, { documentType: DOCUMENT_TYPES[0], documentUrl: '' }])}
            >
              <Plus className="w-4 h-4" /> Add document
            </button>
          </div>
          {form.verificationDocuments.map((item, index) => (
            <div key={index} className="grid md:grid-cols-[180px_1fr_40px] gap-3 items-center">
              <select className="input-field" value={item.documentType} onChange={(e) => updateDocument(index, 'documentType', e.target.value)}>
                {DOCUMENT_TYPES.map((type) => <option key={type}>{type}</option>)}
              </select>
              <input className="input-field" value={item.documentUrl || ''} onChange={(e) => updateDocument(index, 'documentUrl', e.target.value)} placeholder="Document URL" />
              <button type="button" className="text-red-600 p-2" onClick={() => updateField('verificationDocuments', form.verificationDocuments.filter((_, itemIndex) => itemIndex !== index))}>
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {form.verificationDocuments.length === 0 && <p className="text-sm text-gray-500">No credential links added.</p>}
        </section>

        <div className="flex justify-end">
          <button className="btn-primary" disabled={saving}>
            {saving ? 'Submitting...' : 'Submit for verification'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LawyerProfile;
