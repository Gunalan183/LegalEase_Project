import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import StatusBadge from '../../components/dashboard/StatusBadge';
import { getCases, saveCases } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';

const CaseDetail = ({ basePath }) => {
  const { id } = useParams();
  const { user } = useAuth();
  const [cases, setCases] = useState(getCases());
  const item = useMemo(() => cases.find((c) => c.id === id), [cases, id]);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState(item?.status || 'registered');
  const [hearing, setHearing] = useState(item?.nextHearingDate || '');

  if (!item) {
    return <p className="text-gray-600">Case not found.</p>;
  }

  const canEdit = user?.role === 'lawyer' || user?.role === 'admin';

  const saveProgress = () => {
    const next = getCases().map((c) =>
      c.id === item.id
        ? {
            ...c,
            status,
            nextHearingDate: hearing,
            timeline: note.trim()
              ? [...c.timeline, { date: new Date().toISOString().slice(0, 10), title: 'Update', note }]
              : c.timeline
          }
        : c
    );
    saveCases(next);
    setCases(next);
    setNote('');
    toast.success('Case updated');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <Link to={basePath} className="text-sm text-navy-700">
        ← All cases
      </Link>
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <p className="text-xs text-gray-500">{item.caseId}</p>
            <h1 className="text-2xl font-bold text-navy-900">{item.title}</h1>
            <p className="text-gray-600 mt-2">{item.description}</p>
          </div>
          <StatusBadge status={item.status} />
        </div>
        <div className="grid sm:grid-cols-3 gap-4 mt-6 text-sm">
          <div>
            <p className="text-gray-500">Client</p>
            <p className="font-medium">{item.clientName}</p>
          </div>
          <div>
            <p className="text-gray-500">Lawyer</p>
            <p className="font-medium">{item.lawyerName}</p>
          </div>
          <div>
            <p className="text-gray-500">Court</p>
            <p className="font-medium">{item.court}</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-navy-900 mb-4">Timeline</h2>
        <div className="space-y-4">
          {item.timeline.map((event, index) => (
            <div key={`${event.date}-${index}`} className="border-l-2 border-navy-200 pl-4">
              <p className="text-xs text-gray-500">{event.date}</p>
              <p className="font-medium text-navy-900">{event.title}</p>
              <p className="text-sm text-gray-600">{event.note}</p>
            </div>
          ))}
        </div>
      </div>

      {canEdit && (
        <div className="card space-y-4">
          <h2 className="font-semibold text-navy-900">Update progress</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1">Status</label>
              <select className="input-field" value={status} onChange={(e) => setStatus(e.target.value)}>
                {['registered', 'in_progress', 'resolved', 'closed'].map((s) => (
                  <option key={s} value={s}>
                    {s.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1">Next hearing</label>
              <input type="date" className="input-field" value={hearing} onChange={(e) => setHearing(e.target.value)} />
            </div>
          </div>
          <textarea
            className="input-field min-h-[100px]"
            placeholder="Add a timeline note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button onClick={saveProgress} className="btn-primary">
            Save update
          </button>
        </div>
      )}
    </div>
  );
};

export default CaseDetail;
