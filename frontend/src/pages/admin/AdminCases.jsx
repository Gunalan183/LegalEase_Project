import { Link } from 'react-router-dom';
import StatusBadge from '../../components/dashboard/StatusBadge';
import { getCases } from '../../data/mockData';

const AdminCases = () => {
  const cases = getCases();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">All cases</h1>
      <div className="grid gap-4">
        {cases.map((item) => (
          <Link key={item.id} to={`/admin/cases/${item.id}`} className="card hover:shadow-lg transition">
            <div className="flex justify-between gap-3">
              <div>
                <p className="text-xs text-gray-500">{item.caseId}</p>
                <h2 className="font-semibold text-navy-900">{item.title}</h2>
                <p className="text-sm text-gray-600">
                  {item.clientName} · {item.lawyerName}
                </p>
              </div>
              <StatusBadge status={item.status} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AdminCases;
