import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  Clock,
  FileText,
  Gavel,
  Loader2,
  User,
  Building2,
  Hash,
  AlertCircle,
  Save
} from 'lucide-react';
import StatusBadge from '../../components/dashboard/StatusBadge';
import { getCaseById, updateCase, addTimelineEntry } from '../../services/caseService';
import { useAuth } from '../../context/AuthContext';

const CASE_STATUSES = ['active', 'pending', 'closed', 'dismissed'];

const CaseDetail = ({ basePath }) => {
  const { id } = useParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [caseItem, setCaseItem] = useState(null);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState('');
  const [hearing, setHearing] = useState('');

  const fetchCase = async () => {
    try {
      setLoading(true);
      const response = await getCaseById(id);
      const data = response.data?.case || response.data;
      setCaseItem(data);
      setStatus(data?.status || 'active');
      setHearing(data?.nextHearingDate ? data.nextHearingDate.slice(0, 10) : '');
    } catch (error) {
      toast.error(error.message || 'Failed to load case');
      console.error('Error fetching case:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchCase();
    }, 0);
    return () => clearTimeout(timeoutId);
  }, [id]);

  const canEdit = user?.role === 'lawyer' || user?.role === 'admin';

  const saveProgress = async () => {
    setSaving(true);
    try {
      const updatePayload = {};
      if (status !== caseItem.status) updatePayload.status = status;
      const hearingValue = hearing || null;
      if (hearingValue !== (caseItem.nextHearingDate ? caseItem.nextHearingDate.slice(0, 10) : '')) {
        updatePayload.nextHearingDate = hearingValue;
      }

      if (Object.keys(updatePayload).length > 0) {
        const response = await updateCase(caseItem._id, updatePayload);
        setCaseItem(response.data?.case || response.data);
      }

      if (note.trim()) {
        const response = await addTimelineEntry(caseItem._id, {
          title: 'Update',
          description: note.trim()
        });
        setCaseItem(response.data?.case || response.data);
        setNote('');
      }

      toast.success('Case updated');
    } catch (error) {
      toast.error(error.message || 'Failed to update case');
      console.error('Error updating case:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-navy-700 mb-3" />
        <p className="text-slate-500">Loading case details...</p>
      </div>
    );
  }

  if (!caseItem) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Briefcase className="w-10 h-10 text-slate-400" />
        </div>
        <h2 className="text-xl font-bold text-navy-900 mb-2">Case not found</h2>
        <Link
          to={basePath}
          className="inline-flex items-center gap-2 mt-2 text-navy-700 hover:text-navy-900 font-semibold text-sm bg-white border border-slate-200 px-4 py-2 rounded-full transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to all cases
        </Link>
      </div>
    );
  }

  const fieldClass =
    'w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/60 text-slate-900 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white';

  const metaItems = [
    { icon: Briefcase, label: 'Type', value: caseItem.caseType, capitalize: true },
    { icon: AlertCircle, label: 'Priority', value: caseItem.priority, capitalize: true },
    { icon: Calendar, label: 'Filed', value: caseItem.filingDate ? new Date(caseItem.filingDate).toLocaleDateString() : null },
    { icon: Clock, label: 'Next Hearing', value: caseItem.nextHearingDate ? new Date(caseItem.nextHearingDate).toLocaleDateString() : null, highlight: true }
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Back */}
      <Link
        to={basePath}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-navy-900 bg-white border border-slate-200 px-4 py-2 rounded-full transition-all shadow-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        All cases
      </Link>

      {/* ===== Hero ===== */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white shadow-xl shadow-navy-900/20">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-gold-500/20 blur-3xl" />
        <div className="absolute -bottom-24 left-1/4 w-48 h-48 rounded-full bg-blue-400/10 blur-3xl" />

        <div className="relative px-6 sm:px-10 py-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 mb-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-navy-200 bg-white/10 border border-white/15 px-2.5 py-1 rounded-md">
                  <Hash className="w-3 h-3" />
                  {caseItem.caseId}
                </span>
                <StatusBadge status={caseItem.status} />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{caseItem.title}</h1>
              {caseItem.description && (
                <p className="text-navy-100/80 text-sm sm:text-base mt-2 leading-relaxed max-w-3xl">
                  {caseItem.description}
                </p>
              )}
            </div>
            <div className="flex-shrink-0">
              <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center">
                <Gavel className="w-7 h-7 text-gold-400" />
              </div>
            </div>
          </div>

          {/* Meta strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {metaItems.map(({ icon: Icon, label, value, capitalize, highlight }) => (
              <div
                key={label}
                className={`rounded-xl p-3.5 border ${highlight ? 'bg-gold-500/15 border-gold-400/30' : 'bg-white/10 border-white/15'}`}
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-navy-300 mb-1 flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </p>
                <p className={`text-sm font-bold truncate ${highlight ? 'text-gold-300' : 'text-white'}`}>
                  {value ? (capitalize ? value.charAt(0).toUpperCase() + value.slice(1) : value) : '—'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        {/* ===== Left column ===== */}
        <div className="lg:col-span-2 space-y-6">
          {/* Parties */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="font-bold text-navy-900 mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-navy-700" />
              Case Parties
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 bg-slate-50 rounded-xl p-4">
                <div className="w-10 h-10 rounded-lg bg-navy-800 text-white flex items-center justify-center font-bold flex-shrink-0">
                  {caseItem.clientId?.fullName?.charAt(0).toUpperCase() || 'C'}
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 mb-0.5">Client</p>
                  <p className="font-semibold text-navy-900 text-sm truncate">{caseItem.clientId?.fullName || '—'}</p>
                  {caseItem.clientId?.email && (
                    <p className="text-xs text-slate-500 truncate">{caseItem.clientId.email}</p>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-3 bg-slate-50 rounded-xl p-4">
                <div className="w-10 h-10 rounded-lg bg-gold-500 text-navy-900 flex items-center justify-center font-bold flex-shrink-0">
                  {caseItem.lawyerId?.fullName?.charAt(0).toUpperCase() || 'L'}
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 mb-0.5">Lawyer</p>
                  <p className="font-semibold text-navy-900 text-sm truncate">{caseItem.lawyerId?.fullName || '—'}</p>
                  {caseItem.lawyerId?.email && (
                    <p className="text-xs text-slate-500 truncate">{caseItem.lawyerId.email}</p>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-start gap-3 bg-navy-50 rounded-xl p-4">
              <div className="w-10 h-10 rounded-lg bg-navy-800 text-white flex items-center justify-center flex-shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500 mb-0.5">Court</p>
                <p className="font-semibold text-navy-900 text-sm">{caseItem.court || '—'}</p>
                {caseItem.caseNumber && (
                  <p className="text-xs text-slate-500">Case No: {caseItem.caseNumber}</p>
                )}
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="font-bold text-navy-900 mb-5 flex items-center gap-2">
              <Clock className="w-5 h-5 text-navy-700" />
              Timeline
            </h2>
            {caseItem.timeline?.length > 0 ? (
              <div className="space-y-5">
                {[...caseItem.timeline].reverse().map((event, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3.5 h-3.5 rounded-full bg-navy-700 ring-4 ring-navy-100 mt-1 flex-shrink-0" />
                      {index < caseItem.timeline.length - 1 && (
                        <div className="w-px flex-1 bg-slate-200 mt-1" />
                      )}
                    </div>
                    <div className="pb-2 min-w-0">
                      <p className="text-xs text-slate-400">
                        {event.date ? new Date(event.date).toLocaleString() : ''}
                        {event.addedBy?.fullName ? ` · ${event.addedBy.fullName}` : ''}
                      </p>
                      <p className="font-semibold text-navy-900 text-sm">{event.title}</p>
                      {event.description && (
                        <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">{event.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Clock className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-500">No timeline entries yet.</p>
              </div>
            )}
          </div>

          {/* Documents */}
          {caseItem.documents?.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h2 className="font-bold text-navy-900 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-navy-700" />
                Documents
                <span className="ml-auto text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                  {caseItem.documents.length}
                </span>
              </h2>
              <div className="grid sm:grid-cols-2 gap-2">
                {caseItem.documents.map((doc, index) => (
                  <a
                    key={index}
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 bg-slate-50 hover:bg-navy-50 border border-slate-100 hover:border-navy-200 rounded-xl p-3 transition group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-navy-800 text-white flex items-center justify-center flex-shrink-0 group-hover:bg-navy-700 transition">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-navy-900 truncate">{doc.name}</p>
                      <p className="text-xs text-slate-500 capitalize">{doc.category || 'general'}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ===== Right column ===== */}
        <div className="space-y-6">
          {/* Internal notes */}
          {caseItem.notes && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
              <p className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                Internal Notes
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">{caseItem.notes}</p>
            </div>
          )}

          {/* Update progress (lawyer/admin only) */}
          {canEdit && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
              <h2 className="font-bold text-navy-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-navy-700" />
                Update Progress
              </h2>
              <div className="grid gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
                  <select className={`${fieldClass} cursor-pointer`} value={status} onChange={(e) => setStatus(e.target.value)}>
                    {CASE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Next hearing</label>
                  <input type="date" className={fieldClass} value={hearing} onChange={(e) => setHearing(e.target.value)} />
                </div>
              </div>
              <textarea
                className={`${fieldClass} min-h-[100px] resize-none`}
                placeholder="Add a timeline note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <button
                onClick={saveProgress}
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-navy-800 hover:bg-navy-900 text-white font-semibold rounded-xl transition-all shadow-md shadow-navy-900/20 disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? 'Saving...' : 'Save update'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CaseDetail;
