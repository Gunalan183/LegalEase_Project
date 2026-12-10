import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/dashboard/StatusBadge';
import { getCases, saveCases } from '../../data/mockData';

const LawyerCases = () => {
  const { user } = useAuth();
  const [cases, setCases] = useState(getCases());
  const [form, setForm] = useState({ title: '', description: '', clientName: '', court: '' });

  const createCase = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Title is required');
      return;
    }
    const next = {
      id: `c${Date.now()}`,
      caseId: `LE-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      ...form,
      clientEmail: 'demo.client@legalease.dev',
      lawyerName: user.fullName,
      lawyerId: 'self',
      status: 'registered',
      filingDate: new Date().toISOString().slice(0, 10),
      nextHearingDate: '',
      timeline: [{ date: new Date().toISOString().slice(0, 10), title: 'Case registered', note: 'Opened by counsel.' }]
    };
    const all = [next, ...getCases()];
    saveCases(all);
    setCases(all);
    setForm({ title: '', description: '', clientName: '', court: '' });
    toast.success('Case created');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Cases</h1>
        <p className="text-gray-600">Create matters and keep clients updated.</p>
      </div>

      <form onSubmit={createCase} className="card grid md:grid-cols-2 gap-4">
        <input className="input-field" placeholder="Case title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input className="input-field" placeholder="Client name" value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} />
        <input className="input-field md:col-span-2" placeholder="Court" value={form.court} onChange={(e) => setForm({ ...form, court: e.target.value })} />
        <textarea className="input-field md:col-span-2 min-h-[80px]" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="btn-primary md:col-span-2">Create case</button>
      </form>

      <div className="grid gap-4">
        {cases.map((item) => (
          <Link key={item.id} to={`/lawyer/cases/${item.id}`} className="card hover:shadow-lg transition">
            <div className="flex justify-between">
              <div>
                <p className="text-xs text-gray-500">{item.caseId}</p>
                <h2 className="font-semibold text-navy-900">{item.title}</h2>
                <p className="text-sm text-gray-600">{item.clientName}</p>
              </div>
              <StatusBadge status={item.status} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default LawyerCases;
