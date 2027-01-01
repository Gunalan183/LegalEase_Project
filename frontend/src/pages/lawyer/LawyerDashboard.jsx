import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  User, 
  FileText, 
  Calendar, 
  Star, 
  Shield, 
  Edit, 
  AlertCircle,
  CheckCircle,
  XCircle,
  Briefcase,
  TrendingUp,
  Award,
  MapPin,
  Phone,
  Clock,
  Users,
  ArrowRight
} from 'lucide-react';
import { getMyProfile, getLawyerStats } from '../../services/lawyerService';
import { getAppointmentStats } from '../../services/appointmentService';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';

const LawyerDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [appointmentStats, setAppointmentStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [profileRes, statsRes, apptRes] = await Promise.all([
        getMyProfile(),
        getLawyerStats(),
        getAppointmentStats().catch(() => null)
      ]);

      setProfile(profileRes.data.lawyer);
      setStats(statsRes.data.stats);
      if (apptRes?.data?.stats) setAppointmentStats(apptRes.data.stats);
    } catch (error) {
      toast.error(error.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchData();
    }, 0);
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getVerificationBadge = () => {
    if (!profile) return null;

    const badges = {
      pending: {
        icon: Clock,
        text: 'Verification Pending',
        className: 'bg-amber-100/80 backdrop-blur-sm text-amber-800 border-amber-300'
      },
      verified: {
        icon: CheckCircle,
        text: 'Verified Lawyer',
        className: 'bg-emerald-100/80 backdrop-blur-sm text-emerald-800 border-emerald-300'
      },
      rejected: {
        icon: XCircle,
        text: 'Verification Rejected',
        className: 'bg-red-100/80 backdrop-blur-sm text-red-800 border-red-300'
      }
    };

    const badge = badges[profile.verificationStatus];
    const Icon = badge.icon;

    return (
      <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border-2 ${badge.className} shadow-sm`}>
        <Icon className="w-4 h-4" />
        {badge.text}
      </div>
    );
  };

  const chartData = appointmentStats
    ? [
        { name: 'Pending', value: appointmentStats.pending || 0, color: '#f59e0b' },
        { name: 'Confirmed', value: appointmentStats.confirmed || 0, color: '#10b981' },
        { name: 'Completed', value: appointmentStats.completed || 0, color: '#3b82f6' },
        { name: 'Cancelled', value: appointmentStats.cancelled || 0, color: '#ef4444' }
      ].filter(d => d.value > 0)
    : [];

  const getCurrentGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-14 w-14 border-4 border-navy-200 border-t-navy-600 mx-auto mb-4"></div>
          <p className="text-gray-700 font-medium text-lg">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-gray-50">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-3xl font-bold text-navy-900 mb-3">Profile Not Found</h2>
          <p className="text-gray-600 mb-6">Unable to load your lawyer profile.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {getCurrentGreeting()}, {profile.userId?.fullName?.split(' ')[0]}
          </h1>
          <p className="text-gray-600">Welcome to your lawyer dashboard</p>
        </div>

        {/* Profile Header Card */}
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="bg-navy-600 rounded-lg p-3">
                <User className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-1">
                  {profile.userId?.fullName}
                </h2>
                <p className="text-gray-600 mb-3">{profile.userId?.email}</p>
                <div className="flex flex-wrap items-center gap-3">
                  {getVerificationBadge()}
                  {profile.experience && (
                    <span className="text-sm text-gray-600">
                      {profile.experience} years of experience
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            <Link
              to="/lawyer/profile/edit"
              className="inline-flex items-center justify-center px-5 py-2.5 bg-navy-600 text-white rounded-lg font-medium hover:bg-navy-700 transition-colors"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Profile
            </Link>
          </div>
        </div>

        {/* Alert Messages */}
        {(!profile.profileCompleted || (profile.verificationStatus === 'rejected' && profile.verificationNotes)) && (
          <div className="space-y-4 mb-6">
            {/* Profile Completion Warning */}
            {!profile.profileCompleted && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-amber-900 mb-1">Complete Your Profile</h3>
                    <p className="text-sm text-amber-800">
                      Please complete your profile to get verified and start receiving appointments from clients.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Verification Notes */}
            {profile.verificationStatus === 'rejected' && profile.verificationNotes && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-red-900 mb-1">Verification Rejected</h3>
                    <p className="text-sm text-red-800">{profile.verificationNotes}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Cases */}
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <FileText className="w-8 h-8 text-blue-600" />
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Cases</span>
            </div>
            <div className="mt-3">
              <div className="text-3xl font-bold text-gray-900">{stats?.totalCases || 0}</div>
              <p className="text-sm text-gray-600 mt-1">Total cases handled</p>
            </div>
          </div>

          {/* Rating */}
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <Star className="w-8 h-8 text-amber-500" fill="currentColor" />
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Rating</span>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-gray-900">
                  {stats?.rating?.average?.toFixed(1) || '0.0'}
                </span>
                <span className="text-sm text-gray-600">/ 5.0</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                {stats?.rating?.count || 0} {stats?.rating?.count === 1 ? 'review' : 'reviews'}
              </p>
            </div>
          </div>

          {/* Documents */}
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <Shield className="w-8 h-8 text-emerald-600" />
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Documents</span>
            </div>
            <div className="mt-3">
              <div className="text-3xl font-bold text-gray-900">{stats?.documentsUploaded || 0}</div>
              <p className="text-sm text-gray-600 mt-1">Files uploaded</p>
            </div>
          </div>

          {/* Clients */}
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-purple-600" />
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Clients</span>
            </div>
            <div className="mt-3">
              <div className="text-3xl font-bold text-gray-900">{stats?.totalClients || 0}</div>
              <p className="text-sm text-gray-600 mt-1">Active clients</p>
            </div>
          </div>
        </div>

        {/* Appointment Stats Chart */}
        {appointmentStats && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-navy-600 rounded-lg p-2">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Appointment Overview</h2>
                  <p className="text-sm text-gray-500">Status breakdown of all your appointments</p>
                </div>
              </div>
              <span className="text-sm font-semibold text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
                {appointmentStats.total} total
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-center">
              {/* Donut chart */}
              <div className="lg:col-span-2 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {chartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => [`${value} appointment${value === 1 ? '' : 's'}`, name]}
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '13px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="text-center -mt-40 pointer-events-none">
                  <p className="text-3xl font-bold text-navy-900">{appointmentStats.total}</p>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Total</p>
                </div>
              </div>

              {/* Legend + bar chart */}
              <div className="lg:col-span-3 space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {chartData.map((item) => (
                    <div key={item.name} className="bg-gray-50 rounded-xl p-3 text-center border border-gray-100">
                      <p className="text-2xl font-bold" style={{ color: item.color }}>{item.value}</p>
                      <p className="text-xs font-medium text-gray-500">{item.name}</p>
                    </div>
                  ))}
                </div>
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        cursor={{ fill: '#f8fafc' }}
                        contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '13px' }}
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={48}>
                        {chartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Profile Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-6 border border-gray-100">
              <div className="flex items-center gap-3 mb-5">
                <div className="bg-gradient-to-br from-navy-500 to-navy-600 rounded-lg p-2">
                  <User className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Basic Information</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 rounded-xl p-4 border border-gray-100">
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-navy-600 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Bar Council Number</p>
                      <p className="font-semibold text-gray-900">{profile.barCouncilNumber || 'Not provided'}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 rounded-xl p-4 border border-gray-100">
                  <div className="flex items-start gap-3">
                    <Briefcase className="w-5 h-5 text-navy-600 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Experience</p>
                      <p className="font-semibold text-gray-900">{profile.experience ? `${profile.experience} years` : 'Not provided'}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 rounded-xl p-4 border border-gray-100">
                  <div className="flex items-start gap-3">
                    <TrendingUp className="w-5 h-5 text-navy-600 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Consultation Fee</p>
                      <p className="font-semibold text-gray-900">
                        {profile.consultationFee ? `₹${profile.consultationFee}` : 'Not provided'}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 rounded-xl p-4 border border-gray-100">
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-navy-600 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Phone</p>
                      <p className="font-semibold text-gray-900">{profile.userId?.phone || 'Not provided'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Specializations */}
            <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-6 border border-gray-100">
              <div className="flex items-center gap-3 mb-5">
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg p-2">
                  <Award className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Specializations</h2>
              </div>
              {profile.specialization && profile.specialization.length > 0 ? (
                <div className="flex flex-wrap gap-2.5">
                  {profile.specialization.map((spec, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-gradient-to-r from-navy-50 to-blue-50 text-navy-700 rounded-xl text-sm font-semibold border border-navy-100 hover:shadow-md transition-shadow"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No specializations added yet</p>
              )}
            </div>

            {/* About */}
            {profile.about && (
              <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-5">
                  <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg p-2">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">About Me</h2>
                </div>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{profile.about}</p>
              </div>
            )}

            {/* Education */}
            {profile.education && profile.education.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-5">
                  <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg p-2">
                    <Award className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Education</h2>
                </div>
                <div className="space-y-4">
                  {profile.education.map((edu, index) => (
                    <div key={index} className="relative pl-6 pb-4 last:pb-0">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-navy-500 to-indigo-500 rounded-full"></div>
                      <div className="absolute left-[-4px] top-1 w-3 h-3 bg-navy-600 rounded-full border-2 border-white shadow"></div>
                      <h3 className="font-semibold text-gray-900 text-base mb-1">{edu.degree}</h3>
                      <p className="text-sm text-gray-600 mb-0.5">{edu.institution}</p>
                      <p className="text-sm text-gray-500">{edu.year}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Additional Information */}
          <div className="space-y-6">
            {/* Office Address */}
            {profile.officeAddress && (
              <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-5">
                  <div className="bg-gradient-to-br from-red-500 to-pink-600 rounded-lg p-2">
                    <MapPin className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Office Address</h2>
                </div>
                <div className="text-gray-700 space-y-1.5 bg-gradient-to-br from-gray-50 to-blue-50/30 rounded-xl p-4 border border-gray-100">
                  {profile.officeAddress.street && <p className="font-medium">{profile.officeAddress.street}</p>}
                  {profile.officeAddress.city && <p>{profile.officeAddress.city}</p>}
                  {profile.officeAddress.state && <p>{profile.officeAddress.state}</p>}
                  {profile.officeAddress.zipCode && <p className="text-sm text-gray-600">{profile.officeAddress.zipCode}</p>}
                </div>
              </div>
            )}

            {/* Consultation Modes */}
            {profile.consultationModes && profile.consultationModes.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-5">
                  <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg p-2">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Consultation Modes</h2>
                </div>
                <div className="space-y-2.5">
                  {profile.consultationModes.map((mode, index) => (
                    <div key={index} className="flex items-center gap-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-100">
                      <div className="bg-emerald-100 rounded-lg p-1.5">
                        <CheckCircle className="w-4 h-4 text-emerald-600" />
                      </div>
                      <span className="text-gray-700 font-medium text-sm">{mode}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Languages */}
            {profile.languages && profile.languages.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-5">
                  <div className="bg-gradient-to-br from-teal-500 to-cyan-600 rounded-lg p-2">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Languages</h2>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {profile.languages.map((lang, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 bg-gradient-to-r from-gray-100 to-blue-50 text-gray-700 rounded-lg text-sm font-medium border border-gray-200"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Verification Documents */}
            <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-6 border border-gray-100">
              <div className="flex items-center gap-3 mb-5">
                <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-lg p-2">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Verification Documents</h2>
              </div>
              {profile.verificationDocuments && profile.verificationDocuments.length > 0 ? (
                <div className="space-y-2.5">
                  {profile.verificationDocuments.map((doc, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-gray-50 to-blue-50/30 rounded-xl hover:shadow-sm transition-shadow border border-gray-100">
                      <div className="flex items-center gap-2.5">
                        <div className="bg-navy-100 rounded-lg p-1.5">
                          <FileText className="w-4 h-4 text-navy-600" />
                        </div>
                        <span className="text-sm font-medium text-gray-700">{doc.documentType}</span>
                      </div>
                      <a
                        href={doc.documentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-navy-600 hover:text-navy-800 font-medium group"
                      >
                        View
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No documents uploaded yet</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LawyerDashboard;
