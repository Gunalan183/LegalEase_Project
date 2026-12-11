import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  FileText,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Briefcase,
  Loader2,
  Search,
  ArrowRight,
  MessageSquare,
  Scale,
  Sparkles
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

  const statCards = [
    {
      label: t('clientDashboard.totalAppointments'),
      value: stats.total,
      icon: Calendar,
      chip: 'bg-blue-50 text-blue-600',
      trend: TrendingUp,
      trendClass: 'text-emerald-500'
    },
    {
      label: t('clientDashboard.pendingReview'),
      value: stats.pending,
      icon: Clock,
      chip: 'bg-amber-50 text-amber-600',
      trend: null,
      trendClass: ''
    },
    {
      label: t('clientDashboard.confirmed'),
      value: stats.confirmed,
      icon: CheckCircle,
      chip: 'bg-emerald-50 text-emerald-600',
      trend: null,
      trendClass: ''
    },
    {
      label: t('clientDashboard.completed'),
      value: stats.completed,
      icon: FileText,
      chip: 'bg-indigo-50 text-indigo-600',
      trend: null,
      trendClass: ''
    }
  ];

  const quickActions = [
    {
      to: '/client/lawyers',
      icon: Search,
      title: t('clientDashboard.findLawyerTitle'),
      description: t('clientDashboard.findLawyerDesc'),
      chip: 'bg-navy-100 text-navy-700 group-hover:bg-navy-900 group-hover:text-white',
      linkClass: 'text-navy-700 group-hover:text-navy-900'
    },
    {
      to: '/client/appointments',
      icon: Calendar,
      title: t('clientDashboard.myAppointmentsTitle'),
      description: t('clientDashboard.myAppointmentsDesc'),
      chip: 'bg-gold-100 text-gold-700 group-hover:bg-gold-500 group-hover:text-white',
      linkClass: 'text-gold-600 group-hover:text-gold-700'
    },
    {
      to: '/client/cases',
      icon: Briefcase,
      title: t('clientDashboard.myCasesTitle'),
      description: t('clientDashboard.myCasesDesc'),
      chip: 'bg-blue-100 text-blue-600 group-hover:bg-blue-500 group-hover:text-white',
      linkClass: 'text-blue-600 group-hover:text-blue-700'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white px-5 py-4 sm:px-7 sm:py-5 mb-8 shadow-lg shadow-navy-900/20">
          <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-gold-500/15 blur-3xl" />
          <div className="absolute -bottom-20 left-1/3 w-48 h-48 rounded-full bg-white/5 blur-3xl" />

          <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-gold-500 flex items-center justify-center shadow-md shadow-gold-500/30 flex-shrink-0">
                <Scale className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-gold-300 text-xs font-semibold mb-0.5 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {getCurrentGreeting()}
                </p>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                  {user?.fullName?.split(' ')[0] || 'there'}!
                </h1>
                <p className="text-navy-100/80 text-sm mt-0.5">{t('clientDashboard.subtitle')}</p>
              </div>
            </div>

            <Link
              to="/client/lawyers"
              className="inline-flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 text-navy-900 px-4 py-2 rounded-lg font-bold text-sm transition-all shadow-md shadow-gold-500/25 hover:shadow-lg self-start md:self-auto"
            >
              <Search className="w-4 h-4" />
              {t('clientDashboard.findLawyer')}
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          {statCards.map(({ label, value, icon: Icon, chip, trend: TrendIcon, trendClass }) => (
            <div
              key={label}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md hover:-translate-y-0.5 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${chip}`}>
                  <Icon className="w-6 h-6" />
                </div>
                {TrendIcon && <TrendIcon className={`w-5 h-5 ${trendClass}`} />}
              </div>
              <p className="text-sm text-slate-500 mb-1">{label}</p>
              <p className="text-3xl font-bold text-navy-900">{value}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {quickActions.map(({ to, icon: Icon, title, description, chip, linkClass }) => (
            <Link
              key={to}
              to={to}
              className="group bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-xl hover:border-navy-200 transition-all relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-navy-100/60 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity -mr-16 -mt-16"></div>
              <div className="relative">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-all ${chip}`}>
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-navy-900 mb-2">{title}</h3>
                <p className="text-slate-500 mb-4">{description}</p>
                <div className={`flex items-center gap-2 font-semibold transition-all group-hover:gap-3 ${linkClass}`}>
                  <span>{t('common.open')}</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Recent Appointments */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-navy-900">{t('clientDashboard.recentAppointments')}</h2>
              <p className="text-sm text-slate-500 mt-0.5">{t('clientDashboard.recentSubtitle')}</p>
            </div>
            <Link
              to="/client/appointments"
              className="inline-flex items-center gap-1.5 text-navy-700 hover:text-navy-900 font-semibold transition-colors group"
            >
              <span>{t('common.viewAll')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="p-6">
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
              <div className="space-y-4">
                {appointments.map((appointment) => (
                  <div
                    key={appointment._id}
                    className="group border border-slate-200 rounded-2xl p-5 hover:border-navy-300 hover:shadow-md transition-all bg-gradient-to-br from-white to-slate-50/60"
                  >
                    <div className="flex items-start justify-between mb-4 gap-3">
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <div className="w-12 h-12 bg-gradient-to-br from-navy-700 to-navy-900 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0 group-hover:scale-105 transition-transform">
                          {appointment.lawyerId?.fullName?.charAt(0).toUpperCase() || 'L'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-lg text-navy-900 mb-1 truncate">
                            {appointment.lawyerId?.fullName || t('common.lawyer')}
                          </h3>
                          <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                            <MessageSquare className="w-4 h-4 flex-shrink-0" />
                            <span className="capitalize">{appointment.consultationType}</span>
                          </div>
                          <p className="text-sm text-slate-600 line-clamp-1">
                            <span className="font-medium text-slate-700">{t('common.reason')}:</span> {appointment.reason}
                          </p>
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        {getStatusBadge(appointment.status)}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 pt-4 border-t border-slate-100">
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                          <Calendar className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">{t('common.date')}</p>
                          <p className="font-semibold text-slate-800">
                            {new Date(appointment.appointmentDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center">
                          <Clock className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">{t('common.time')}</p>
                          <p className="font-semibold text-slate-800">
                            {appointment.timeSlot.start} - {appointment.timeSlot.end}
                          </p>
                        </div>
                      </div>

                      {appointment.fee && (
                        <div className="flex items-center gap-2 text-sm ml-auto">
                          <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
                            <span className="text-emerald-600 font-bold text-xs">₹</span>
                          </div>
                          <div>
                            <p className="text-xs text-slate-400">{t('common.fee')}</p>
                            <p className="font-semibold text-slate-800">₹{appointment.fee}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;
