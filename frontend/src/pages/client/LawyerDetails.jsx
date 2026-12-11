import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  MapPin,
  Briefcase,
  Phone,
  Mail,
  Calendar,
  CheckCircle,
  Award,
  Clock,
  MessageSquare,
  Loader2,
  Scale,
  GraduationCap,
  Globe
} from 'lucide-react';
import { getLawyerById } from '../../services/lawyerService';
import toast from 'react-hot-toast';

const LawyerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchLawyer = async () => {
    try {
      setLoading(true);
      const response = await getLawyerById(id);
      setLawyer(response.data.lawyer);
    } catch (error) {
      toast.error(error.message || 'Failed to load lawyer details');
      navigate('/client/lawyers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchLawyer();
    }, 0);
    return () => clearTimeout(timeoutId);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-14 h-14 animate-spin text-navy-700 mx-auto mb-4" />
          <p className="text-slate-700 font-medium text-lg">Loading lawyer profile...</p>
          <p className="text-slate-400 text-sm mt-2">Please wait a moment</p>
        </div>
      </div>
    );
  }

  if (!lawyer) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50 flex items-center justify-center">
        <div className="text-center max-w-md px-4">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Briefcase className="w-10 h-10 text-slate-400" />
          </div>
          <h2 className="text-3xl font-bold text-navy-900 mb-3">Lawyer Not Found</h2>
          <p className="text-slate-500 mb-6">The lawyer profile you're looking for doesn't exist or has been removed.</p>
          <Link
            to="/client/lawyers"
            className="inline-flex items-center gap-2 bg-navy-800 hover:bg-navy-900 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Lawyer List
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/client/lawyers')}
          className="inline-flex items-center gap-2 text-slate-500 hover:text-navy-900 mb-6 font-medium transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Lawyers</span>
        </button>

        {/* Hero Section */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden mb-6">
          {/* Top Banner */}
          <div className="h-28 sm:h-36 bg-gradient-to-r from-navy-900 via-navy-800 to-navy-700 relative">
            <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-gold-500/15 blur-3xl" />
            <div className="absolute bottom-0 left-1/4 w-40 h-40 rounded-full bg-white/5 blur-3xl" />
          </div>

          <div className="px-5 sm:px-8 pb-6 sm:pb-8">
            <div className="flex flex-col md:flex-row gap-6 -mt-12 sm:-mt-16 relative">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <div className="w-28 h-28 sm:w-32 sm:h-32 bg-gradient-to-br from-navy-700 to-navy-900 rounded-2xl flex items-center justify-center text-white text-5xl font-bold shadow-xl border-4 border-white">
                  {lawyer.userId?.fullName?.charAt(0).toUpperCase() || 'L'}
                </div>
              </div>

              {/* Profile Info */}
              <div className="flex-1 pt-14 sm:pt-24">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-3 flex-wrap">
                      <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-navy-900">
                        {lawyer.userId?.fullName}
                      </h1>
                      {lawyer.barCouncilNumber && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold border border-emerald-200">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Verified</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-3 mb-4">
                      <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3.5 py-2.5">
                        <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
                          <Briefcase className="w-4.5 h-4.5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Experience</p>
                          <p className="font-bold text-navy-900 text-sm">{lawyer.experience} years</p>
                        </div>
                      </div>

                      {lawyer.officeAddress?.city && (
                        <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3.5 py-2.5">
                          <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center">
                            <MapPin className="w-4.5 h-4.5 text-purple-600" />
                          </div>
                          <div>
                            <p className="text-xs text-slate-400">Location</p>
                            <p className="font-bold text-navy-900 text-sm">{lawyer.officeAddress.city}</p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3.5 py-2.5">
                        <div className="w-9 h-9 bg-gradient-to-r from-gold-400 to-orange-400 rounded-lg flex items-center justify-center">
                          <Star className="w-4.5 h-4.5 text-white fill-current" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Rating</p>
                          <p className="font-bold text-navy-900 text-sm">
                            {lawyer.rating.average.toFixed(1)}
                            <span className="text-xs text-slate-400 font-normal ml-1">({lawyer.rating.count})</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Specializations */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {lawyer.specialization.map((spec, index) => (
                        <span
                          key={index}
                          className="px-3 py-1.5 bg-navy-50 text-navy-700 text-sm font-semibold rounded-xl border border-navy-100"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>

                    {lawyer.barCouncilNumber && (
                      <div className="inline-flex items-center gap-2 text-sm text-slate-500">
                        <Award className="w-4 h-4 text-gold-600" />
                        <span>Bar Council: <span className="font-semibold text-navy-900">{lawyer.barCouncilNumber}</span></span>
                      </div>
                    )}
                  </div>

                  {/* Booking Card */}
                  <div className="md:w-80 flex-shrink-0">
                    <div className="bg-gradient-to-br from-navy-900 to-navy-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-gold-400 rounded-full blur-3xl opacity-20"></div>

                      <div className="relative">
                        <div className="text-center mb-6">
                          <p className="text-sm text-navy-200 mb-1">Consultation Fee</p>
                          <div className="flex items-baseline justify-center gap-1">
                            <span className="text-5xl font-bold text-white">₹{lawyer.consultationFee}</span>
                          </div>
                          <p className="text-sm text-navy-300 mt-1">per session</p>
                        </div>

                        <button
                          onClick={() => navigate(`/client/appointments/book/${lawyer.userId._id}`)}
                          className="w-full bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700 text-white font-bold py-3.5 rounded-xl transition-all mb-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
                        >
                          <Calendar className="w-5 h-5" />
                          Book Appointment
                        </button>

                        <button className="w-full bg-white/10 backdrop-blur border border-white/20 text-white font-semibold py-3 rounded-xl hover:bg-white/20 transition-all flex items-center justify-center gap-2">
                          <MessageSquare className="w-5 h-5" />
                          Send Message
                        </button>

                        {/* Quick Stats */}
                        <div className="mt-6 pt-6 border-t border-white/20 space-y-3">
                          <div className="flex items-center gap-3 text-white text-sm">
                            <Briefcase className="w-4 h-4 opacity-75" />
                            <span><span className="font-bold">{lawyer.totalCases || 0}</span> cases handled</span>
                          </div>
                          {lawyer.languages && lawyer.languages.length > 0 && (
                            <div className="flex items-center gap-3 text-white text-sm">
                              <Globe className="w-4 h-4 opacity-75" />
                              <span>{lawyer.languages.join(', ')}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* About */}
            {lawyer.about && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h2 className="text-xl font-bold text-navy-900 mb-4 flex items-center gap-2">
                  <Scale className="w-5 h-5 text-gold-600" />
                  About
                </h2>
                <p className="text-slate-600 whitespace-pre-line leading-relaxed">
                  {lawyer.about}
                </p>
              </div>
            )}

            {/* Education */}
            {lawyer.education && lawyer.education.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h2 className="text-xl font-bold text-navy-900 mb-4 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-gold-600" />
                  Education
                </h2>
                <div className="space-y-4">
                  {lawyer.education.map((edu, index) => (
                    <div key={index} className="flex items-start gap-4 bg-slate-50 rounded-xl p-4">
                      <div className="bg-navy-100 p-2.5 rounded-lg flex-shrink-0">
                        <Award className="w-5 h-5 text-navy-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-navy-900">{edu.degree}</h3>
                        <p className="text-slate-500 text-sm">{edu.institution}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{edu.year}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Achievements */}
            {lawyer.achievements && lawyer.achievements.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h2 className="text-xl font-bold text-navy-900 mb-4">Achievements & Awards</h2>
                <div className="space-y-4">
                  {lawyer.achievements.map((achievement, index) => (
                    <div key={index} className="border-l-4 border-gold-400 pl-4">
                      <h3 className="font-semibold text-navy-900">{achievement.title}</h3>
                      {achievement.description && (
                        <p className="text-slate-500 text-sm mt-1">{achievement.description}</p>
                      )}
                      <p className="text-xs text-slate-400 mt-1">{achievement.year}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews Section (Placeholder) */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h2 className="text-xl font-bold text-navy-900 mb-4">Client Reviews</h2>
              <div className="text-center py-8 text-slate-400">
                <Star className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p>Reviews feature coming soon</p>
              </div>
            </div>
          </div>

          {/* Right Column - Additional Info */}
          <div className="space-y-6">
            {/* Contact Information */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h3 className="font-bold text-navy-900 mb-4">Contact Information</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-slate-600">
                  <div className="w-9 h-9 bg-slate-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4 text-slate-400" />
                  </div>
                  <span className="text-sm break-all">{lawyer.userId?.email}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <div className="w-9 h-9 bg-slate-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Phone className="w-4 h-4 text-slate-400" />
                  </div>
                  <span className="text-sm">{lawyer.userId?.phone}</span>
                </div>
              </div>
            </div>

            {/* Office Address */}
            {lawyer.officeAddress && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="font-bold text-navy-900 mb-4">Office Address</h3>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 bg-slate-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4 text-slate-400" />
                  </div>
                  <div className="text-sm text-slate-600">
                    {lawyer.officeAddress.street && <p>{lawyer.officeAddress.street}</p>}
                    {lawyer.officeAddress.city && <p>{lawyer.officeAddress.city}</p>}
                    {lawyer.officeAddress.state && <p>{lawyer.officeAddress.state}</p>}
                    {lawyer.officeAddress.zipCode && <p>{lawyer.officeAddress.zipCode}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* Consultation Modes */}
            {lawyer.consultationModes && lawyer.consultationModes.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="font-bold text-navy-900 mb-4">Consultation Modes</h3>
                <div className="space-y-2">
                  {lawyer.consultationModes.map((mode, index) => (
                    <div key={index} className="flex items-center gap-2.5 text-slate-600">
                      <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <span className="text-sm">{mode}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Availability */}
            {lawyer.availability && lawyer.availability.days && lawyer.availability.days.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="font-bold text-navy-900 mb-4">Availability</h3>
                <div className="mb-4">
                  <p className="text-xs text-slate-400 mb-2">Working Days</p>
                  <div className="flex flex-wrap gap-1.5">
                    {lawyer.availability.days.map((day, index) => (
                      <span
                        key={index}
                        className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold rounded-lg"
                      >
                        {day.substring(0, 3)}
                      </span>
                    ))}
                  </div>
                </div>

                {lawyer.availability.timeSlots && lawyer.availability.timeSlots.length > 0 && (
                  <div>
                    <p className="text-xs text-slate-400 mb-2">Time Slots</p>
                    <div className="space-y-1.5">
                      {lawyer.availability.timeSlots.map((slot, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm text-slate-600">
                          <Clock className="w-4 h-4 text-slate-400" />
                          <span>{slot.start} - {slot.end}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Languages */}
            {lawyer.languages && lawyer.languages.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="font-bold text-navy-900 mb-4">Languages</h3>
                <div className="flex flex-wrap gap-1.5">
                  {lawyer.languages.map((lang, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 bg-slate-100 text-slate-600 text-sm font-medium rounded-full"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LawyerDetails;
