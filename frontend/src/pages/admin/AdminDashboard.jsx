import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Briefcase,
  Calendar,
  FileText,
  TrendingUp,
  CheckCircle,
  Clock,
  Shield,
  Loader2,
  ArrowRight,
  UserPlus,
  CalendarCheck,
  Scale,
  Database,
  Server,
  Mail,
  HardDrive,
  Activity,
  ShieldCheck
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const timeAgo = (dateStr) => {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalLawyers: 0,
    verifiedLawyers: 0,
    pendingVerifications: 0,
    totalAppointments: 0,
    completedAppointments: 0,
    totalArticles: 0,
    publishedArticles: 0
  });
  const [activity, setActivity] = useState([]);
  const [systemStatus, setSystemStatus] = useState(null);
  const [statusCheckedLabel, setStatusCheckedLabel] = useState('');
  const [appointmentTrend, setAppointmentTrend] = useState([]);
  const [roleDistribution, setRoleDistribution] = useState([]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch all data in parallel with proper error handling
      const [usersRes, lawyersRes, appointmentsRes, allUsersRes, allAppointmentsRes, statusRes] = await Promise.all([
        api.get('/admin/users/stats').catch(err => {
          console.log('Users stats error:', err.message);
          return { data: { total: 0 } };
        }),
        api.get('/admin/lawyers').catch(err => {
          console.log('Lawyers error:', err.message);
          return { data: { lawyers: [] } };
        }),
        api.get('/admin/appointments/stats').catch(err => {
          console.log('Appointments stats error:', err.message);
          return { data: { total: 0, completed: 0 } };
        }),
        api.get('/admin/users').catch(err => {
          console.log('All users error:', err.message);
          return { data: { users: [] } };
        }),
        api.get('/admin/appointments').catch(err => {
          console.log('All appointments error:', err.message);
          return { data: { appointments: [] } };
        }),
        api.get('/admin/system-status').catch(err => {
          console.log('System status error:', err.message);
          return { data: { services: null } };
        })
      ]);

      // Calculate lawyer stats
      const allLawyers = lawyersRes.data.lawyers || [];
      const verifiedLawyers = allLawyers.filter(l => l.verificationStatus === 'verified').length;
      const pendingLawyers = allLawyers.filter(l => l.verificationStatus === 'pending').length;

      // Build recent activity feed from real data
      const feed = [];
      (allUsersRes.data?.users || []).slice(0, 6).forEach(u => {
        feed.push({
          icon: 'user',
          title: `${u.fullName || u.email} registered`,
          sub: `New ${u.role}`,
          time: u.createdAt,
          timeLabel: timeAgo(u.createdAt)
        });
      });
      (allAppointmentsRes.data?.appointments || []).slice(0, 6).forEach(a => {
        feed.push({
          icon: 'appointment',
          title: 'New appointment booked',
          sub: `${a.client?.fullName || 'Client'} with ${a.lawyer?.fullName || 'Lawyer'}`,
          time: a.createdAt,
          timeLabel: timeAgo(a.createdAt)
        });
      });
      allLawyers.slice(0, 4).forEach(l => {
        feed.push({
          icon: 'lawyer',
          title: `${l.userId?.fullName || 'A lawyer'} joined`,
          sub: 'New lawyer profile',
          time: l.createdAt,
          timeLabel: timeAgo(l.createdAt)
        });
      });
      feed.sort((a, b) => new Date(b.time) - new Date(a.time));
      setActivity(feed.slice(0, 8));

      // Appointment trend: last 14 days
      const appts = allAppointmentsRes.data?.appointments || [];
      const byDay = {};
      appts.forEach(a => {
        const d = new Date(a.createdAt || a.appointmentDate);
        if (isNaN(d)) return;
        const key = d.toISOString().slice(0, 10);
        byDay[key] = (byDay[key] || 0) + 1;
      });
      const trend = [];
      for (let i = 13; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        trend.push({
          day: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          appointments: byDay[key] || 0
        });
      }
      setAppointmentTrend(trend);

      // User role distribution
      const users = allUsersRes.data?.users || [];
      const roleCounts = { client: 0, lawyer: 0, admin: 0 };
      users.forEach(u => {
        if (roleCounts[u.role] !== undefined) roleCounts[u.role] += 1;
      });
      setRoleDistribution([
        { name: 'Clients', value: roleCounts.client, color: '#a78bfa' },
        { name: 'Lawyers', value: roleCounts.lawyer, color: '#7c3aed' },
        { name: 'Admins', value: roleCounts.admin, color: '#c4b5fd' }
      ]);

      // System status from real checks
      if (statusRes.data?.services) {
        setSystemStatus(statusRes.data.services);
        setStatusCheckedLabel(timeAgo(statusRes.data.timestamp || new Date().toISOString()));
      } else {
        setSystemStatus(null);
        setStatusCheckedLabel('');
      }

      setStats({
        totalUsers: usersRes.data.total || 0,
        totalLawyers: allLawyers.length,
        verifiedLawyers: verifiedLawyers,
        pendingVerifications: pendingLawyers,
        totalAppointments: appointmentsRes.data.total || 0,
        completedAppointments: appointmentsRes.data.completed || 0,
        totalArticles: 0,
        publishedArticles: 0
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Don't show error toast, just log it since we have fallbacks
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchDashboardData();
    }, 0);
    return () => clearTimeout(timeoutId);
  }, []);

  const activityIcon = (type) => {
    switch (type) {
      case 'user':
        return <UserPlus className="w-4 h-4 text-violet-300" />;
      case 'appointment':
        return <CalendarCheck className="w-4 h-4 text-emerald-400" />;
      case 'lawyer':
        return <Scale className="w-4 h-4 text-amber-400" />;
      default:
        return <Activity className="w-4 h-4 text-slate-400" />;
    }
  };

  const activityChip = (type) => {
    switch (type) {
      case 'user':
        return 'bg-violet-500/10 border-violet-500/20';
      case 'appointment':
        return 'bg-emerald-500/10 border-emerald-500/20';
      case 'lawyer':
        return 'bg-amber-500/10 border-amber-500/20';
      default:
        return 'bg-slate-500/10 border-slate-500/20';
    }
  };

  const serviceMeta = {
    api: { label: 'API Server', icon: Server },
    database: { label: 'Database', icon: Database },
    email: { label: 'Email Service', icon: Mail },
    cloud: { label: 'Cloud Storage', icon: HardDrive }
  };

  const statusDisplay = (status) => {
    switch (status) {
      case 'operational':
        return { text: 'Operational', className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30', dot: 'bg-emerald-400 animate-pulse' };
      case 'down':
        return { text: 'Down', className: 'bg-red-500/10 text-red-400 border-red-500/30', dot: 'bg-red-400' };
      default:
        return { text: 'Not configured', className: 'bg-slate-500/10 text-slate-400 border-slate-500/30', dot: 'bg-slate-500' };
    }
  };

  const metricCards = [
    { label: 'Total Users', value: stats.totalUsers, icon: Users, accent: 'text-violet-400', chip: 'bg-violet-500/10 border-violet-500/30', sub: 'All registered users' },
    { label: 'Total Lawyers', value: stats.totalLawyers, icon: Briefcase, accent: 'text-fuchsia-400', chip: 'bg-fuchsia-500/10 border-fuchsia-500/30', sub: `${stats.verifiedLawyers} verified` },
    { label: 'Pending Verifications', value: stats.pendingVerifications, icon: Clock, accent: 'text-amber-400', chip: 'bg-amber-500/10 border-amber-500/30', sub: 'Awaiting review', link: '/admin/lawyers/verify' },
    { label: 'Total Appointments', value: stats.totalAppointments, icon: Calendar, accent: 'text-emerald-400', chip: 'bg-emerald-500/10 border-emerald-500/30', sub: `${stats.completedAppointments} completed` }
  ];

  const panelClass = 'bg-[#0e0e18]/90 border border-purple-500/20 rounded-2xl backdrop-blur-sm';

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-purple-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#150a2e] via-[#0e0e18] to-[#0b0b13] border border-purple-500/25 px-6 py-6 sm:px-8 shadow-[0_0_40px_rgba(124,58,237,0.15)]">
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-purple-600/20 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-5 h-5 text-purple-400" />
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-purple-400">Admin Console</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Welcome back, {user?.fullName?.split(' ')[0] || 'Admin'}
            </h1>
            <p className="text-slate-400 text-sm mt-1">Platform overview and security monitoring</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400 bg-white/5 border border-purple-500/20 rounded-xl px-4 py-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            All systems monitored
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metricCards.map(({ label, value, icon: Icon, accent, chip, sub, link }) => (
          <div key={label} className={`${panelClass} p-5 hover:border-purple-400/40 transition-all group`}>
            <div className="flex items-start justify-between mb-4">
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${chip}`}>
                <Icon className={`w-5 h-5 ${accent}`} />
              </div>
              <TrendingUp className="w-4 h-4 text-slate-600 group-hover:text-purple-400 transition-colors" />
            </div>
            <p className="text-3xl font-bold text-white">{value}</p>
            <p className="text-sm font-medium text-slate-300 mt-1">{label}</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-slate-500">{sub}</span>
              {link && (
                <Link to={link} className="text-xs font-semibold text-purple-400 hover:text-purple-300">
                  Review →
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className={`${panelClass} lg:col-span-2 p-5 sm:p-6`}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-white">Appointment Activity</h3>
              <p className="text-xs text-slate-500">Bookings per day — last 14 days</p>
            </div>
            <Calendar className="w-5 h-5 text-purple-400" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={appointmentTrend} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="apptGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: '#12121c', border: '1px solid rgba(167,139,250,0.3)', borderRadius: '12px', fontSize: '12px' }}
                  labelStyle={{ color: '#c4b5fd' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Area type="monotone" dataKey="appointments" stroke="#a78bfa" strokeWidth={2} fill="url(#apptGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`${panelClass} p-5 sm:p-6`}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-white">User Roles</h3>
              <p className="text-xs text-slate-500">Distribution across platform</p>
            </div>
            <Users className="w-5 h-5 text-fuchsia-400" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  strokeWidth={0}
                >
                  {roleDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#12121c', border: '1px solid rgba(167,139,250,0.3)', borderRadius: '12px', fontSize: '12px' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2">
            {roleDistribution.map((r) => (
              <div key={r.name} className="flex items-center gap-1.5 text-xs text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: r.color }} />
                {r.name} ({r.value})
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-bold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/admin/lawyers/verify"
            className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/15 to-transparent p-5 hover:border-amber-400/60 transition-all group"
          >
            <Clock className="w-8 h-8 text-amber-400 mb-3" />
            <h3 className="text-base font-bold text-white mb-1">Verify Lawyers</h3>
            <p className="text-sm text-slate-400">Review pending verification requests</p>
            {stats.pendingVerifications > 0 && (
              <span className="mt-3 inline-flex px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                {stats.pendingVerifications} pending
              </span>
            )}
          </Link>

          <Link
            to="/admin/users"
            className="relative overflow-hidden rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-600/20 to-transparent p-5 hover:border-violet-400/60 hover:shadow-[0_0_25px_rgba(139,92,246,0.2)] transition-all group"
          >
            <Users className="w-8 h-8 text-violet-400 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-base font-bold text-white mb-1">Manage Users</h3>
            <p className="text-sm text-slate-400 mb-3">View and manage all users</p>
            <div className="flex items-center text-sm font-semibold text-violet-300">
              <span>Go to Users</span>
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            to="/admin/articles"
            className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/15 to-transparent p-5 hover:border-emerald-400/60 transition-all group"
          >
            <FileText className="w-8 h-8 text-emerald-400 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="text-base font-bold text-white mb-1">Manage Articles</h3>
            <p className="text-sm text-slate-400 mb-3">Create and manage legal articles</p>
            <div className="flex items-center text-sm font-semibold text-emerald-300">
              <span>Go to Articles</span>
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Activity + System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Activity */}
        <div className={`${panelClass} overflow-hidden`}>
          <div className="px-6 py-5 border-b border-purple-500/15 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/25 flex items-center justify-center">
              <Activity className="w-5 h-5 text-violet-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Recent Activity</h3>
              <p className="text-xs text-slate-500">Latest platform events</p>
            </div>
          </div>
          <div className="p-4 sm:p-6">
            {activity.length === 0 ? (
              <div className="text-center py-10 text-slate-500">
                <Clock className="w-10 h-10 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No recent activity yet</p>
              </div>
            ) : (
              <div className="space-y-1">
                {activity.map((item, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors">
                    <div className={`w-9 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 ${activityChip(item.icon)}`}>
                      {activityIcon(item.icon)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-200 truncate">{item.title}</p>
                      <p className="text-xs text-slate-500 truncate">{item.sub}</p>
                    </div>
                    <span className="text-xs text-slate-500 flex-shrink-0">{item.timeLabel}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* System Status */}
        <div className={`${panelClass} overflow-hidden`}>
          <div className="px-6 py-5 border-b border-purple-500/15 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">System Status</h3>
                <p className="text-xs text-slate-500">Live service health checks</p>
              </div>
            </div>
            {statusCheckedLabel && (
              <span className="text-xs text-slate-500">Checked {statusCheckedLabel}</span>
            )}
          </div>
          <div className="p-4 sm:p-6">
            {!systemStatus ? (
              <div className="text-center py-10 text-slate-500">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-purple-400" />
                <p className="text-sm">Checking services...</p>
              </div>
            ) : (
              <div className="space-y-3">
                {Object.entries(serviceMeta).map(([key, { label, icon: Icon }]) => {
                  const display = statusDisplay(systemStatus[key]);
                  return (
                    <div key={key} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-purple-500/10">
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4 text-slate-400" />
                        <span className="text-sm font-medium text-slate-300">{label}</span>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${display.className}`}>
                        <span className={`w-2 h-2 rounded-full ${display.dot}`} />
                        {display.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Admin Responsibilities */}
      <div className="rounded-2xl border border-violet-500/25 bg-gradient-to-r from-violet-600/10 to-transparent p-6">
        <div className="flex items-start gap-4">
          <Shield className="w-6 h-6 text-violet-400 mt-1 flex-shrink-0" />
          <div>
            <h4 className="font-bold text-white mb-1">Admin Responsibilities</h4>
            <ul className="text-sm text-slate-400 space-y-1">
              <li>• Review and verify lawyer profiles and credentials</li>
              <li>• Monitor platform activity and user interactions</li>
              <li>• Manage content and ensure compliance with legal standards</li>
              <li>• Handle user reports and disputes</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
