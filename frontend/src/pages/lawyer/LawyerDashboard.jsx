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
  Briefcase
} from 'lucide-react';
import { getMyProfile, getLawyerStats } from '../../services/lawyerService';
import toast from 'react-hot-toast';

const LawyerDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [profileRes, statsRes] = await Promise.all([
        getMyProfile(),
        getLawyerStats()
      ]);
      
      setProfile(profileRes.data.lawyer);
      setStats(statsRes.data.stats);
    } catch (error) {
      toast.error(error.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const getVerificationBadge = () => {
    if (!profile) return null;

    const badges = {
      pending: {
        icon: AlertCircle,
        text: 'Verification Pending',
        className: 'bg-yellow-100 text-yellow-800 border-yellow-300'
      },
      verified: {
        icon: CheckCircle,
        text: 'Verified',
        className: 'bg-green-100 text-green-800 border-green-300'
      },
      rejected: {
        icon: XCircle,
        text: 'Verification Rejected',
        className: 'bg-red-100 text-red-800 border-red-300'
      }
    };

    const badge = badges[profile.verificationStatus];
    const Icon = badge.icon;

    return (
      <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${badge.className}`}>
        <Icon className="w-4 h-4 mr-2" />
        {badge.text}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-navy-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Profile Not Found</h2>
          <p className="text-gray-600">Unable to load your profile</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-navy-600 rounded-full p-4">
                <Briefcase className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {profile.userId?.fullName}
                </h1>
                <p className="text-gray-600">{profile.userId?.email}</p>
                <div className="mt-2">
                  {getVerificationBadge()}
                </div>
              </div>
            </div>
            <Link
              to="/lawyer/profile/edit"
              className="mt-4 md:mt-0 btn-primary inline-flex items-center"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Profile
            </Link>
          </div>

          {/* Profile Completion Warning */}
          {!profile.profileCompleted && (
            <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex">
                <AlertCircle className="w-5 h-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-medium text-yellow-800">
                    Profile Incomplete
                  </h3>
                  <p className="text-sm text-yellow-700 mt-1">
                    Please complete your profile to get verified and start receiving appointments.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Verification Notes */}
          {profile.verificationStatus === 'rejected' && profile.verificationNotes && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex">
                <XCircle className="w-5 h-5 text-red-600 mr-3 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-medium text-red-800">
                    Verification Rejection Reason
                  </h3>
                  <p className="text-sm text-red-700 mt-1">
                    {profile.verificationNotes}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Cases</p>
                <p className="text-3xl font-bold text-navy-600">{stats?.totalCases || 0}</p>
              </div>
              <FileText className="w-10 h-10 text-navy-600 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Rating</p>
                <div className="flex items-center">
                  <p className="text-3xl font-bold text-gold-500">
                    {stats?.rating?.average?.toFixed(1) || '0.0'}
                  </p>
                  <Star className="w-6 h-6 text-gold-500 ml-2" fill="currentColor" />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {stats?.rating?.count || 0} reviews
                </p>
              </div>
              <Star className="w-10 h-10 text-gold-500 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Documents</p>
                <p className="text-3xl font-bold text-navy-600">{stats?.documentsUploaded || 0}</p>
              </div>
              <Shield className="w-10 h-10 text-navy-600 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Experience</p>
                <p className="text-3xl font-bold text-navy-600">{profile.experience || 0}y</p>
              </div>
              <Briefcase className="w-10 h-10 text-navy-600 opacity-20" />
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Basic Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Bar Council Number</p>
                  <p className="font-medium">{profile.barCouncilNumber || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Experience</p>
                  <p className="font-medium">{profile.experience ? `${profile.experience} years` : 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Consultation Fee</p>
                  <p className="font-medium">
                    {profile.consultationFee ? `₹${profile.consultationFee}` : 'Not provided'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-medium">{profile.userId?.phone || 'Not provided'}</p>
                </div>
              </div>
            </div>

            {/* Specializations */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Specializations</h2>
              {profile.specialization && profile.specialization.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {profile.specialization.map((spec, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-navy-100 text-navy-800 rounded-full text-sm font-medium"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No specializations added</p>
              )}
            </div>

            {/* About */}
            {profile.about && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">About</h2>
                <p className="text-gray-700 whitespace-pre-line">{profile.about}</p>
              </div>
            )}

            {/* Education */}
            {profile.education && profile.education.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Education</h2>
                <div className="space-y-4">
                  {profile.education.map((edu, index) => (
                    <div key={index} className="border-l-4 border-navy-600 pl-4">
                      <h3 className="font-semibold text-gray-900">{edu.degree}</h3>
                      <p className="text-sm text-gray-600">{edu.institution}</p>
                      <p className="text-sm text-gray-500">{edu.year}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Office Address */}
            {profile.officeAddress && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Office Address</h2>
                <div className="text-gray-700">
                  {profile.officeAddress.street && <p>{profile.officeAddress.street}</p>}
                  {profile.officeAddress.city && <p>{profile.officeAddress.city}</p>}
                  {profile.officeAddress.state && <p>{profile.officeAddress.state}</p>}
                  {profile.officeAddress.zipCode && <p>{profile.officeAddress.zipCode}</p>}
                </div>
              </div>
            )}

            {/* Consultation Modes */}
            {profile.consultationModes && profile.consultationModes.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Consultation Modes</h2>
                <div className="space-y-2">
                  {profile.consultationModes.map((mode, index) => (
                    <div key={index} className="flex items-center">
                      <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                      <span className="text-gray-700">{mode}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Languages */}
            {profile.languages && profile.languages.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Languages</h2>
                <div className="flex flex-wrap gap-2">
                  {profile.languages.map((lang, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Verification Documents */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Verification Documents</h2>
              {profile.verificationDocuments && profile.verificationDocuments.length > 0 ? (
                <div className="space-y-2">
                  {profile.verificationDocuments.map((doc, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div className="flex items-center">
                        <FileText className="w-4 h-4 text-gray-600 mr-2" />
                        <span className="text-sm text-gray-700">{doc.documentType}</span>
                      </div>
                      <a
                        href={doc.documentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-navy-600 hover:underline"
                      >
                        View
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No documents uploaded</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LawyerDashboard;
