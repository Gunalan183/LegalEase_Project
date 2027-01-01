import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Briefcase,
  Loader2,
  Search,
  ArrowRight,
  Sparkles,
  ChevronRight,
  CalendarDays,
  Video,
  Phone,
  MapPin
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAppointments } from '../../services/appointmentService';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';

const ClientDashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchAppointments = async () => {
    try {
      const response = await getAppointments({ limit: 5 });
      const appointmentsList = response.data.appointments || [];
      setAppointments(appointmentsList);

      // Calculate stats
      const stats = {
        total: appointmentsList.length,
        pending: appointmentsList.filter(a => a.status === 'pending').length,
        confirmed: appointmentsList.filter(a => a.status === 'confirmed').length,
        completed: appointmentsList.filter(a => a.status === 'completed').length
      };
      setStats(stats);
    } catch (error) {
      toast.error(error.message || t('clientDashboard.failedLoad'));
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

  const getStatusBadge = (status) => {
    const badges = {
      pending: { icon: Clock, text: t('common.status.pending'), className: 'bg-amber-50 text-amber-700 border-amber-200' },
      confirmed: { icon: CheckCircle, text: t('common.status.confirmed'), className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      completed: { icon: CheckCircle, text: t('common.status.completed'), className: 'bg-blue-50 text-blue-700 border-blue-200' },
      cancelled: { icon: XCircle, text: t('common.status.cancelled'), className: 'bg-red-50 text-red-700 border-red-200' },
      rejected: { icon: XCircle, text: t('common.status.rejected'), className: 'bg-red-50 text-red-700 border-red-200' }
    };

    const badge = badges[status] || badges.pending;
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${badge.className}`}>
        <Icon className="w-3.5 h-3.5" />
        {badge.text}
      </span>
    );
  };

  const getCurrentGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('clientDashboard.greetingMorning');
    if (hour < 18) return t('clientDashboard.greetingAfternoon');
    return t('clientDashboard.greetingEvening');
  };

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  const statCards = [
    {
      label: t('clientDashboard.totalAppointments'),
      value: stats.total,
      icon: Calendar,
      chip: 'bg-blue-50 text-blue-600',
      bar: 'bg-blue-500'
    },
    {
      label: t('clientDashboard.pendingReview'),
      value: stats.pending,
      icon: Clock,
      chip: 'bg-amber-50 text-amber-600',
      bar: 'bg-amber-500'
    },
    {
      label: t('clientDashboard.confirmed'),
      value: stats.confirmed,
      icon: CheckCircle,
      chip: 'bg-emerald-50 text-emerald-600',
      bar: 'bg-emerald-500'
    },
    {
      label: t('clientDashboard.completed'),
      value: stats.completed,
      icon: FileText,
      chip: 'bg-indigo-50 text-indigo-600',
      bar: 'bg-indigo-500'
    }
  ];

  const quickActions = [
    {
      to: '/client/lawyers',
      icon: Search,
      title: t('clientDashboard.findLawyerTitle'),
      description: t('clientDashboard.findLawyerDesc'),
      chip: 'bg-navy-100 text-navy-700 group-hover:bg-navy-900 group-hover:text-white'
    },
    {
      to: '/client/appointments',
      icon: Calendar,
      title: t('clientDashboard.myAppointmentsTitle'),
      description: t('clientDashboard.myAppointmentsDesc'),
      chip: 'bg-gold-100 text-gold-700 group-hover:bg-gold-500 group-hover:text-white'
    },
    {
      to: '/client/cases',
      icon: Briefcase,
      title: t('clientDashboard.myCasesTitle'),
      description: t('clientDashboard.myCasesDesc'),
      chip: 'bg-blue-100 text-blue-600 group-hover:bg-blue-500 group-hover:text-white'
    }
  ];

  const modeIcon = (mode) => {
    const m = (mode || '').toLowerCase();
    if (m.includes('video')) return Video;
    if (m.includes('phone')) return Phone;
    return MapPin;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ===== Hero ===== */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white mb-8 shadow-xl shadow-navy-900/20">
          {/* decorative texture */}
          <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-gold-500/20 blur-3xl" />
          <div className="absolute -bottom-24 left-1/4 w-56 h-56 rounded-full bg-blue-400/10 blur-3xl" />

          <div className="relative px-6 sm:px-10 py-8 sm:py-10">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              {/* Left: greeting */}
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-navy-900 text-2xl sm:text-3xl font-extrabold shadow-lg shadow-gold-500/30 flex-shrink-0">
                  {user?.fullName?.charAt(0).toUpperCase() || 'C'}
                </div>
                <div>
                  <p className="text-gold-300 text-xs sm:text-sm font-semibold mb-1 inline-flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    {getCurrentGreeting()}
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    {user?.fullName || 'there'}!
                  </h1>
                  <p className="text-navy-100/80 text-sm mt-1">{t('clientDashboard.subtitle')}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-full px-3 py-1 text-xs font-medium text-navy-100">
                      <CalendarDays className="w-3.5 h-3.5 text-gold-400" />
                      {todayLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: CTAs */}
              <div className="flex flex-col sm:flex-row gap-3 lg:flex-col xl:flex-row">
                <Link
                  to="/client/lawyers"
                  className="inline-flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 text-navy-900 px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-lg shadow-gold-500/30 hover:shadow-xl"
                >
                  <Search className="w-4 h-4" />
                  {t('clientDashboard.findLawyer')}
                </Link>
                <Link
                  to="/client/appointments"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-6 py-3 rounded-xl font-bold text-sm transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  {t('clientDashboard.myAppointmentsTitle')}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ===== Stats ===== */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 mb-8">
          {statCards.map(({ label, value, icon: Icon, chip, bar }) => (
            <div
              key={label}
              className="group bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all"
            >
              <div className={`h-1.5 ${bar}`} />
              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${chip}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-3xl font-extrabold text-navy-900 leading-none mb-1.5">{value}</p>
                <p className="text-sm text-slate-500 font-medium">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ===== Quick Actions ===== */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {quickActions.map(({ to, icon: Icon, title, description, chip }) => (
            <Link
              key={to}
              to={to}
              className="group bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-xl hover:border-navy-200 transition-all relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-navy-100/60 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity -mr-16 -mt-16"></div>
              <div className="relative flex items-start justify-between">
                <div className={`w-13 h-13 p-3.5 rounded-xl flex items-center justify-center transition-all ${chip}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-navy-700 group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="text-lg font-bold text-navy-900 mt-4 mb-1.5">{title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
            </Link>
          ))}
        </div>

        {/* ===== Recent Appointments ===== */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-navy-50 rounded-xl flex items-center justify-center">
                <Calendar className="w-5 h-5 text-navy-700" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy-900">{t('clientDashboard.recentAppointments')}</h2>
                <p className="text-sm text-slate-500">{t('clientDashboard.recentSubtitle')}</p>
              </div>
            </div>
            <Link
              to="/client/appointments"
              className="inline-flex items-center gap-1.5 text-navy-700 hover:text-navy-900 font-semibold transition-colors group text-sm"
            >
              <span>{t('common.viewAll')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="p-5 sm:p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-14">
                <Loader2 className="w-10 h-10 animate-spin text-navy-600 mb-4" />
                <p className="text-slate-500">{t('clientDashboard.loadingAppointments')}</p>
              </div>
            ) : appointments.length === 0 ? (
              <div className="text-center py-14">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-10 h-10 text-slate-400" />
                </div>
                <h3 className="text-xl font-bold text-navy-900 mb-2">{t('clientDashboard.noAppointments')}</h3>
                <p className="text-slate-500 mb-6 max-w-md mx-auto">
                  {t('clientDashboard.noAppointmentsDesc')}
                </p>
                <Link
                  to="/client/lawyers"
                  className="inline-flex items-center gap-2 bg-navy-800 hover:bg-navy-900 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg"
                >
                  <Search className="w-5 h-5" />
                  {t('clientDashboard.findLawyer')}
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.map((appointment) => {
                  const ModeIcon = modeIcon(appointment.consultationType);
                  return (
                    <div
                      key={appointment._id}
                      className="group flex flex-col sm:flex-row sm:items-center gap-4 border border-slate-200 rounded-2xl p-4 sm:p-5 hover:border-navy-300 hover:shadow-md transition-all bg-gradient-to-br from-white to-slate-50/60"
                    >
                      {/* Lawyer + reason */}
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <div className="w-12 h-12 bg-gradient-to-br from-navy-700 to-navy-900 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0 group-hover:scale-105 transition-transform">
                          {appointment.lawyerId?.fullName?.charAt(0).toUpperCase() || 'L'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h3 className="font-bold text-navy-900 truncate">
                              {appointment.lawyerId?.fullName || t('common.lawyer')}
                            </h3>
                            {getStatusBadge(appointment.status)}
                          </div>
                          <p className="text-sm text-slate-600 line-clamp-1 mb-2">
                            {appointment.reason}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                              <ModeIcon className="w-3.5 h-3.5 text-navy-500" />
                              <span className="capitalize">{appointment.consultationType}</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-blue-500" />
                              {new Date(appointment.appointmentDate).toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-purple-500" />
                              {appointment.timeSlot?.start} - {appointment.timeSlot?.end}
                            </span>
                            {appointment.fee && (
                              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                                ₹{appointment.fee}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;
