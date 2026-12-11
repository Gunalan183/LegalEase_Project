import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, FileText, User, Award, Briefcase, CalendarClock, Loader2, Scale } from 'lucide-react';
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

const SectionHeader = ({ icon: Icon, title, subtitle, action }) => (
  <div className="flex items-start justify-between gap-3">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-navy-50 flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-navy-700" />
      </div>
      <div>
        <h2 className="text-base font-bold text-navy-900">{title}</h2>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
    </div>
    {action}
  </div>
);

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

  const inputClass =
    'w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/60 text-slate-900 placeholder-slate-400 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white';

  const chipBase = 'px-3 py-1.5 rounded-full text-sm font-medium transition-all border';
  const chipSelected = 'bg-navy-800 border-navy-800 text-white shadow-sm';
  const chipUnselected = 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50';

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-navy-700 mb-3" />
        <p className="text-slate-500">Loading professional profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white px-6 py-6 sm:px-10 sm:py-8 shadow-xl shadow-navy-900/20">
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="absolute -bottom-20 left-1/4 w-56 h-56 rounded-full bg-white/5 blur-3xl" />

        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gold-500 flex items-center justify-center shadow-lg shadow-gold-500/30 flex-shrink-0">
              <Scale className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Professional Profile</h1>
              <p className="text-navy-100/80 text-sm mt-1">
                Complete your credentials and practice details for admin verification.
              </p>
            </div>
          </div>
          <div className="self-start sm:self-center">
            <StatusBadge status={verificationStatus} />
          </div>
        </div>
      </div>

      {verificationStatus === 'rejected' && verificationNotes && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="font-bold text-red-800 text-sm">Verification feedback</p>
          <p className="mt-1 text-sm text-red-700">{verificationNotes}</p>
        </div>
      )}

      <form onSubmit={submit} className="space-y-6">
        {/* Account contact */}
        <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6 space-y-4">
          <SectionHeader icon={User} title="Account contact" subtitle="Basic details linked to your account" />
          <div className="grid md:grid-cols-2 gap-4">
            <input className={inputClass} value={form.fullName} onChange={(e) => updateField('fullName', e.target.value)} placeholder="Full name" />
            <input className={inputClass} value={form.phone} onChange={(e) => updateField('phone', e.target.value)} placeholder="Phone number" />
          </div>
        </section>

        {/* Credentials */}
        <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6 space-y-4">
          <SectionHeader icon={Award} title="Credentials" subtitle="Bar council enrollment and practice background" />
          <div className="grid md:grid-cols-2 gap-4">
            <input className={inputClass} value={form.barCouncilNumber} onChange={(e) => updateField('barCouncilNumber', e.target.value)} placeholder="Bar Council enrollment number" />
            <input type="number" min="0" max="70" className={inputClass} value={form.experience} onChange={(e) => updateField('experience', e.target.value)} placeholder="Years of experience" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-2">Specializations</p>
            <div className="flex flex-wrap gap-2">
              {SPECIALIZATIONS.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => toggleListValue(form.specialization, item, (value) => updateField('specialization', value))}
                  className={`${chipBase} ${form.specialization.includes(item) ? chipSelected : chipUnselected}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Education */}
        <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6 space-y-4">
          <SectionHeader
            icon={Award}
            title="Education"
            subtitle="Degrees and institutions"
            action={
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-navy-800 hover:bg-navy-900 text-white rounded-xl text-sm font-semibold transition shadow-sm flex-shrink-0"
                onClick={() => updateField('education', [...form.education, { degree: '', institution: '', year: '' }])}
              >
                <Plus className="w-4 h-4" /> Add education
              </button>
            }
          />
          {form.education.length === 0 ? (
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center">
              <p className="text-sm text-slate-500">No education entries added yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {form.education.map((item, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_120px_44px] gap-3 items-center p-4 bg-slate-50/70 border border-slate-100 rounded-xl">
                  <input className={inputClass} value={item.degree} onChange={(e) => updateEducation(index, 'degree', e.target.value)} placeholder="Degree" />
                  <input className={inputClass} value={item.institution} onChange={(e) => updateEducation(index, 'institution', e.target.value)} placeholder="Institution" />
                  <input type="number" className={inputClass} value={item.year} onChange={(e) => updateEducation(index, 'year', e.target.value)} placeholder="Year" />
                  <button
                    type="button"
                    className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition justify-self-start md:justify-self-center"
                    title="Remove education"
                    onClick={() => updateField('education', form.education.filter((_, itemIndex) => itemIndex !== index))}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Practice details */}
        <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6 space-y-4">
          <SectionHeader icon={Briefcase} title="Practice details" subtitle="Office address, fees and consultation preferences" />
          <div className="grid md:grid-cols-2 gap-4">
            <input className={`${inputClass} md:col-span-2`} value={form.officeAddress.street} onChange={(e) => updateAddress('street', e.target.value)} placeholder="Office street address" />
            <input className={inputClass} value={form.officeAddress.city} onChange={(e) => updateAddress('city', e.target.value)} placeholder="City" />
            <input className={inputClass} value={form.officeAddress.state} onChange={(e) => updateAddress('state', e.target.value)} placeholder="State" />
            <input className={inputClass} value={form.officeAddress.zipCode} onChange={(e) => updateAddress('zipCode', e.target.value)} placeholder="ZIP code" />
            <input type="number" min="0" className={inputClass} value={form.consultationFee} onChange={(e) => updateField('consultationFee', e.target.value)} placeholder="Consultation fee" />
            <input className={inputClass} value={form.languages.join(', ')} onChange={(e) => updateField('languages', e.target.value.split(',').map((item) => item.trim()).filter(Boolean))} placeholder="Languages, comma separated" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-2">Consultation modes</p>
            <div className="flex flex-wrap gap-2">
              {CONSULTATION_MODES.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => toggleListValue(form.consultationModes, item, (value) => updateField('consultationModes', value))}
                  className={`${chipBase} ${form.consultationModes.includes(item) ? 'bg-gold-500 border-gold-500 text-navy-900 shadow-sm' : chipUnselected}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <textarea
            className={`${inputClass} min-h-[120px] resize-none`}
            value={form.about}
            onChange={(e) => updateField('about', e.target.value)}
            placeholder="About your practice"
          />
        </section>

        {/* Availability preview */}
        <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6 space-y-4">
          <SectionHeader icon={CalendarClock} title="Availability preview" subtitle="Working days and consultation hours shown to clients" />
          <div className="flex flex-wrap gap-2">
            {DAYS.map((day) => (
              <button
                type="button"
                key={day}
                onClick={() => toggleListValue(form.availability.days, day, (value) => updateAvailability('days', value))}
                className={`${chipBase} ${form.availability.days.includes(day) ? chipSelected : chipUnselected}`}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Start time</label>
              <input type="time" className={inputClass} value={form.availability.timeSlots[0]?.start || ''} onChange={(e) => updateTimeSlot(0, 'start', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">End time</label>
              <input type="time" className={inputClass} value={form.availability.timeSlots[0]?.end || ''} onChange={(e) => updateTimeSlot(0, 'end', e.target.value)} />
            </div>
          </div>
        </section>

        {/* Verification documents */}
        <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6 space-y-4">
          <SectionHeader
            icon={FileText}
            title="Verification documents"
            subtitle="Provide links to certificates or uploaded credential files."
            action={
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-navy-800 hover:bg-navy-900 text-white rounded-xl text-sm font-semibold transition shadow-sm flex-shrink-0"
                onClick={() => updateField('verificationDocuments', [...form.verificationDocuments, { documentType: DOCUMENT_TYPES[0], documentUrl: '' }])}
              >
                <Plus className="w-4 h-4" /> Add document
              </button>
            }
          />
          {form.verificationDocuments.length === 0 ? (
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center">
              <p className="text-sm text-slate-500">No credential links added yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {form.verificationDocuments.map((item, index) => (
                <div key={index} className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 bg-slate-50/70 border border-slate-100 rounded-xl">
                  <div className="w-10 h-10 rounded-lg bg-navy-100 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-navy-700" />
                  </div>
                  <div className="grid sm:grid-cols-[180px_1fr] gap-3 flex-1">
                    <select
                      className={`${inputClass} cursor-pointer`}
                      value={item.documentType}
                      onChange={(e) => updateDocument(index, 'documentType', e.target.value)}
                    >
                      {DOCUMENT_TYPES.map((type) => <option key={type}>{type}</option>)}
                    </select>
                    <input
                      className={inputClass}
                      value={item.documentUrl || ''}
                      onChange={(e) => updateDocument(index, 'documentUrl', e.target.value)}
                      placeholder="Document URL"
                    />
                  </div>
                  <button
                    type="button"
                    className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition self-start sm:self-center flex-shrink-0"
                    title="Remove document"
                    onClick={() => updateField('verificationDocuments', form.verificationDocuments.filter((_, itemIndex) => itemIndex !== index))}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-navy-800 hover:bg-navy-900 text-white font-semibold rounded-xl transition-all shadow-lg shadow-navy-900/25 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={saving}
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? 'Submitting...' : 'Submit for verification'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LawyerProfile;
