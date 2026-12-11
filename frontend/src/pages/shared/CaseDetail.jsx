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
  User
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
        <Link to={basePath} className="text-navy-700 hover:text-navy-900 font-semibold text-sm">
          ← Back to all cases
        </Link>
      </div>
    );
  }

  const fieldClass =
    'w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/60 text-slate-900 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white';

  return (
    <div className="space-y-6 max-w-4xl">
      <Link
        to={basePath}
        className="inline-flex items-center gap-2 text-sm font-semibold text-navy-700 hover:text-navy-900 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        All cases
      </Link>

      {/* Overview Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-xs font-mono font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                {caseItem.caseId}
              </span>
              <StatusBadge status={caseItem.status} />
            </div>
            <h1 className="text-2xl font-bold text-navy-900">{caseItem.title}</h1>
            {caseItem.description && (
              <p className="text-slate-600 mt-2 leading-relaxed">{caseItem.description}</p>
            )}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mt-6">
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" /> Client
            </p>
            <p className="font-semibold text-navy-900 text-sm">{caseItem.clientId?.fullName || '—'}</p>
            {caseItem.clientId?.email && (
              <p className="text-xs text-slate-500 truncate">{caseItem.clientId.email}</p>
            )}
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1 flex items-center gap-1.5">
              <Gavel className="w-3.5 h-3.5" /> Lawyer
            </p>
            <p className="font-semibold text-navy-900 text-sm">{caseItem.lawyerId?.fullName || '—'}</p>
            {caseItem.lawyerId?.email && (
              <p className="text-xs text-slate-500 truncate">{caseItem.lawyerId.email}</p>
            )}
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" /> Court
            </p>
            <p className="font-semibold text-navy-900 text-sm">{caseItem.court || '—'}</p>
            {caseItem.caseNumber && (
              <p className="text-xs text-slate-500">Case No: {caseItem.caseNumber}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1">Type</p>
            <p className="font-semibold text-navy-900 text-sm capitalize">{caseItem.caseType || '—'}</p>
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1">Priority</p>
            <p className="font-semibold text-navy-900 text-sm capitalize">{caseItem.priority || '—'}</p>
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Filed
            </p>
            <p className="font-semibold text-navy-900 text-sm">
              {caseItem.filingDate ? new Date(caseItem.filingDate).toLocaleDateString() : '—'}
            </p>
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Next Hearing
            </p>
            <p className="font-semibold text-navy-900 text-sm">
              {caseItem.nextHearingDate ? new Date(caseItem.nextHearingDate).toLocaleDateString() : '—'}
            </p>
          </div>
        </div>

        {caseItem.notes && (
          <div className="mt-4 bg-amber-50 border border-amber-100 rounded-xl p-4">
            <p className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1">Internal Notes</p>
            <p className="text-sm text-slate-700">{caseItem.notes}</p>
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8">
        <h2 className="font-bold text-navy-900 mb-5 flex items-center gap-2">
          <Clock className="w-5 h-5 text-navy-700" />
          Timeline
        </h2>
        {caseItem.timeline?.length > 0 ? (
          <div className="space-y-4">
            {[...caseItem.timeline].reverse().map((event, index) => (
              <div key={index} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-navy-600 mt-1.5 flex-shrink-0" />
                  {index < caseItem.timeline.length - 1 && (
                    <div className="w-px flex-1 bg-slate-200 mt-1" />
                  )}
                </div>
                <div className="pb-4">
                  <p className="text-xs text-slate-400">
                    {event.date ? new Date(event.date).toLocaleString() : ''}
                    {event.addedBy?.fullName ? ` · ${event.addedBy.fullName}` : ''}
                  </p>
                  <p className="font-semibold text-navy-900 text-sm">{event.title}</p>
                  {event.description && (
                    <p className="text-sm text-slate-600 mt-0.5">{event.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No timeline entries yet.</p>
        )}
      </div>

      {/* Documents */}
      {caseItem.documents?.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8">
          <h2 className="font-bold text-navy-900 mb-5 flex items-center gap-2">
            <FileText className="w-5 h-5 text-navy-700" />
            Documents
          </h2>
          <div className="space-y-2">
            {caseItem.documents.map((doc, index) => (
              <a
                key={index}
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 bg-slate-50 hover:bg-slate-100 rounded-xl p-3 transition"
              >
                <FileText className="w-5 h-5 text-navy-700 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-navy-900 truncate">{doc.name}</p>
                  <p className="text-xs text-slate-500 capitalize">{doc.category || 'general'}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Update progress (lawyer/admin only) */}
      {canEdit && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8 space-y-4">
          <h2 className="font-bold text-navy-900">Update progress</h2>
          <div className="grid sm:grid-cols-2 gap-4">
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
            className="inline-flex items-center gap-2 px-6 py-3 bg-navy-800 hover:bg-navy-900 text-white font-semibold rounded-xl transition-all shadow-md shadow-navy-900/20 disabled:opacity-50"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? 'Saving...' : 'Save update'}
          </button>
        </div>
      )}
    </div>
  );
};

export default CaseDetail;
