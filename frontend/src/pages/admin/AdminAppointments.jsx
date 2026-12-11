import { useState, useEffect } from 'react';
import { Search, Filter, Calendar, Clock, CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const panelClass = 'bg-[#0e0e18]/90 border border-purple-500/20 rounded-2xl backdrop-blur-sm';
const inputClass =
  'w-full px-4 py-2.5 bg-[#12121c] border border-purple-500/25 rounded-xl text-sm text-slate-200 placeholder-slate-500 transition focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-400/60';

function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/appointments');
      setAppointments(response.data.data.appointments);
    } catch (error) {
      toast.error('Failed to load appointments');
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchAppointments();
    }, 0);
    return () => clearTimeout(timeoutId);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-sky-500/10 text-sky-400 border border-sky-500/30';
      case 'completed':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30';
      case 'cancelled':
        return 'bg-red-500/10 text-red-400 border border-red-500/30';
      case 'rejected':
        return 'bg-slate-500/10 text-slate-400 border border-slate-500/30';
      default:
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/30';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'confirmed': return <CheckCircle className="w-3.5 h-3.5" />;
      case 'completed': return <CheckCircle className="w-3.5 h-3.5" />;
      case 'cancelled': return <XCircle className="w-3.5 h-3.5" />;
      case 'rejected': return <XCircle className="w-3.5 h-3.5" />;
      default: return <AlertCircle className="w-3.5 h-3.5" />;
    }
  };

  const filteredAppointments = appointments.filter(apt => {
    const matchesSearch = apt.clientId?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         apt.lawyerId?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         apt.consultationType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         apt.reason?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: appointments.length,
    pending: appointments.filter(a => a.status === 'pending').length,
    confirmed: appointments.filter(a => a.status === 'confirmed').length,
    completed: appointments.filter(a => a.status === 'completed').length
  };

  const statCards = [
    { label: 'Total', value: stats.total, icon: Calendar, chip: 'bg-violet-500/10 border-violet-500/30', accent: 'text-violet-400' },
    { label: 'Pending', value: stats.pending, icon: AlertCircle, chip: 'bg-amber-500/10 border-amber-500/30', accent: 'text-amber-400' },
    { label: 'Confirmed', value: stats.confirmed, icon: CheckCircle, chip: 'bg-sky-500/10 border-sky-500/30', accent: 'text-sky-400' },
    { label: 'Completed', value: stats.completed, icon: CheckCircle, chip: 'bg-emerald-500/10 border-emerald-500/30', accent: 'text-emerald-400' }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <Loader2 className="w-12 h-12 text-purple-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#150a2e] via-[#0e0e18] to-[#0b0b13] border border-purple-500/25 px-6 py-6 sm:px-8">
        <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-purple-600/20 blur-3xl" />
        <div className="relative">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Appointment Management</h1>
          <p className="text-slate-400 text-sm mt-1">Monitor all appointments across the platform</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, chip, accent }) => (
          <div key={label} className={`${panelClass} p-5`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${chip}`}>
                <Icon className={`w-5 h-5 ${accent}`} />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{value}</p>
            <p className="text-sm text-slate-400 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className={`${panelClass} p-4`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by client, lawyer, or case type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`${inputClass} pl-10`}
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 pointer-events-none" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`${inputClass} pl-10 pr-10 appearance-none cursor-pointer`}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Appointments List */}
      <div className="space-y-4">
        {filteredAppointments.map((apt) => (
          <div key={apt._id} className={`${panelClass} p-6 hover:border-purple-400/40 transition-all`}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <h3 className="text-lg font-bold text-white">{apt.consultationType || 'Consultation'}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 ${getStatusColor(apt.status)}`}>
                    {getStatusIcon(apt.status)}
                    {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                  </span>
                </div>
                {apt.reason && (
                  <p className="text-sm text-slate-400 line-clamp-2">{apt.reason}</p>
                )}
              </div>
              <div className="text-right flex-shrink-0 ml-4">
                <p className="text-xs text-slate-500">Appointment Date</p>
                <p className="font-semibold text-white">
                  {new Date(apt.appointmentDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
                <p className="text-sm text-slate-400">
                  {apt.timeSlot?.start} - {apt.timeSlot?.end}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Client Info */}
              <div className="border-l-2 border-sky-500/60 pl-4">
                <p className="text-xs text-slate-500 mb-1 font-semibold tracking-wider">CLIENT</p>
                <p className="font-semibold text-white mb-1">{apt.clientId?.fullName || 'N/A'}</p>
                <p className="text-sm text-slate-400">{apt.clientId?.email || 'N/A'}</p>
                {apt.clientId?.phone && (
                  <p className="text-sm text-slate-400">{apt.clientId.phone}</p>
                )}
              </div>

              {/* Lawyer Info */}
              <div className="border-l-2 border-purple-500/60 pl-4">
                <p className="text-xs text-slate-500 mb-1 font-semibold tracking-wider">LAWYER</p>
                <p className="font-semibold text-white mb-1">{apt.lawyerId?.fullName || 'N/A'}</p>
                <p className="text-sm text-slate-400">{apt.lawyerId?.email || 'N/A'}</p>
                {apt.fee && (
                  <p className="text-sm text-violet-300 font-medium mt-1">Fee: ₹{apt.fee}</p>
                )}
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-purple-500/10 flex items-center gap-2 text-xs text-slate-500">
              <Clock className="w-3.5 h-3.5" />
              <span>Created {new Date(apt.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>

      {filteredAppointments.length === 0 && (
        <div className={`${panelClass} p-12 text-center`}>
          <Calendar className="w-14 h-14 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No Appointments Found</h3>
          <p className="text-slate-500 text-sm">Try adjusting your search or filter criteria</p>
        </div>
      )}

      {/* Info Banner */}
      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
        <p className="text-sm text-emerald-300">
          <strong>Connected:</strong> Real appointment data from your database. All appointments across the platform are displayed here.
        </p>
      </div>
    </div>
  );
}

export default AdminAppointments;
