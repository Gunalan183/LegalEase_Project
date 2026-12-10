import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { filterByUser, getDocuments, saveDocuments } from '../../data/mockData';

const Documents = () => {
  const { user } = useAuth();
  const [items, setItems] = useState(filterByUser(getDocuments(), user, 'ownerEmail'));
  const [name, setName] = useState('');
  const [caseId, setCaseId] = useState('');

  const add = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Enter a document name');
      return;
    }
    const doc = {
      id: `d${Date.now()}`,
      name,
      type: 'PDF',
      size: '256 KB',
      caseId: caseId || 'Unassigned',
      uploadedBy: user.fullName,
      uploadedAt: new Date().toISOString().slice(0, 10),
      ownerEmail: user.email
    };
    const next = [doc, ...getDocuments()];
    saveDocuments(next);
    setItems(filterByUser(next, user, 'ownerEmail'));
    setName('');
    setCaseId('');
    toast.success('Document recorded');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Documents</h1>
        <p className="text-gray-600">Keep case files organized. Uploads are stored locally for this demo.</p>
      </div>

      <form onSubmit={add} className="card grid md:grid-cols-3 gap-4">
        <input className="input-field" placeholder="File name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="input-field" placeholder="Case ID (optional)" value={caseId} onChange={(e) => setCaseId(e.target.value)} />
        <button className="btn-primary">Add document</button>
      </form>

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b">
              <th className="py-3 pr-4">Name</th>
              <th className="py-3 pr-4">Case</th>
              <th className="py-3 pr-4">Uploaded by</th>
              <th className="py-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b last:border-0">
                <td className="py-3 pr-4 font-medium text-navy-900">{item.name}</td>
                <td className="py-3 pr-4">{item.caseId}</td>
                <td className="py-3 pr-4">{item.uploadedBy}</td>
                <td className="py-3">{item.uploadedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <p className="text-sm text-gray-500 py-6">No documents yet.</p>}
      </div>
    </div>
  );
};

export default Documents;
