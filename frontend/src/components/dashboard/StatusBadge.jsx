import { statusClass, statusLabel } from '../../data/mockData';

const StatusBadge = ({ status }) => (
  <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusClass(status)}`}>
    {statusLabel(status)}
  </span>
);

export default StatusBadge;
