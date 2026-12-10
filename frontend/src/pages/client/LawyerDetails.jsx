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
  DollarSign,
  MessageSquare,
  Loader2
} from 'lucide-react';
import { getLawyerById } from '../../services/lawyerService';
import toast from 'react-hot-toast';

const LawyerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLawyer();
  }, [id]);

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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-navy-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading lawyer details...</p>
        </div>
      </div>
    );
  }

  if (!lawyer) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Lawyer Not Found</h2>
          <Link to="/client/lawyers" className="text-navy-600 hover:underline">
            ← Back to Lawyer List
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/client/lawyers')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Lawyers
        </button>

        {/* Header Section */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {lawyer.userId?.fullName}
                  </h1>
                  <div className="flex items-center text-gray-600 mb-2">
                    <Briefcase className="w-5 h-5 mr-2" />
                    <span className="font-medium">{lawyer.experience} years of experience</span>
                  </div>
                  {lawyer.officeAddress?.city && (
                    <div className="flex items-center text-gray-600">
                      <MapPin className="w-5 h-5 mr-2" />
                      <span>{lawyer.officeAddress.city}, {lawyer.officeAddress.state}</span>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center bg-gold-100 px-4 py-2 rounded-lg">
                  <Star className="w-6 h-6 text-gold-500 fill-current mr-2" />
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{lawyer.rating.average.toFixed(1)}</p>
                    <p className="text-xs text-gray-600">{lawyer.rating.count} reviews</p>
                  </div>
                </div>
              </div>

              {/* Specializations */}
              <div className="mb-4">
                <div className="flex flex-wrap gap-2">
                  {lawyer.specialization.map((spec, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-navy-100 text-navy-800 text-sm font-medium rounded-full"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bar Council */}
              {lawyer.barCouncilNumber && (
                <div className="mb-4 inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Bar Council: {lawyer.barCouncilNumber}
                </div>
              )}
            </div>

            {/* Booking Card */}
            <div className="bg-gradient-to-br from-navy-600 to-navy-800 text-white rounded-lg p-6 md:w-80">
              <div className="mb-4">
                <p className="text-sm opacity-90 mb-1">Consultation Fee</p>
                <p className="text-4xl font-bold">₹{lawyer.consultationFee}</p>
                <p className="text-sm opacity-75 mt-1">per session</p>
              </div>

              <button 
                onClick={() => navigate(`/client/appointments/book/${lawyer.userId._id}`)}
                className="w-full bg-gold-500 hover:bg-gold-600 text-white font-semibold py-3 rounded-lg transition-colors mb-3"
              >
                <Calendar className="w-5 h-5 inline mr-2" />
                Book Appointment
              </button>

              <button className="w-full bg-white text-navy-600 font-semibold py-3 rounded-lg hover:bg-gray-100 transition-colors">
                <MessageSquare className="w-5 h-5 inline mr-2" />
                Send Message
              </button>

              {/* Quick Stats */}
              <div className="mt-6 pt-6 border-t border-white/20 space-y-3">
                <div className="flex items-center text-sm">
                  <Briefcase className="w-4 h-4 mr-3 opacity-75" />
                  <span>{lawyer.totalCases} cases handled</span>
                </div>
                {lawyer.languages && lawyer.languages.length > 0 && (
                  <div className="flex items-center text-sm">
                    <MessageSquare className="w-4 h-4 mr-3 opacity-75" />
                    <span>{lawyer.languages.join(', ')}</span>
                  </div>
                )}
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
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">About</h2>
                <p className="text-gray-700 whitespace-pre-line leading-relaxed">
                  {lawyer.about}
                </p>
              </div>
            )}

            {/* Education */}
            {lawyer.education && lawyer.education.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Education</h2>
                <div className="space-y-4">
                  {lawyer.education.map((edu, index) => (
                    <div key={index} className="flex items-start space-x-4">
                      <div className="bg-navy-100 p-3 rounded-lg">
                        <Award className="w-6 h-6 text-navy-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{edu.degree}</h3>
                        <p className="text-gray-600">{edu.institution}</p>
                        <p className="text-sm text-gray-500">{edu.year}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Achievements */}
            {lawyer.achievements && lawyer.achievements.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Achievements & Awards</h2>
                <div className="space-y-4">
                  {lawyer.achievements.map((achievement, index) => (
                    <div key={index} className="border-l-4 border-gold-500 pl-4">
                      <h3 className="font-semibold text-gray-900">{achievement.title}</h3>
                      {achievement.description && (
                        <p className="text-gray-600 text-sm mt-1">{achievement.description}</p>
                      )}
                      <p className="text-sm text-gray-500 mt-1">{achievement.year}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews Section (Placeholder) */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Client Reviews</h2>
              <div className="text-center py-8 text-gray-500">
                <Star className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p>Reviews feature coming soon</p>
              </div>
            </div>
          </div>

          {/* Right Column - Additional Info */}
          <div className="space-y-6">
            {/* Contact Information */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="font-bold text-gray-900 mb-4">Contact Information</h3>
              <div className="space-y-3">
                <div className="flex items-center text-gray-700">
                  <Mail className="w-5 h-5 text-gray-400 mr-3" />
                  <span className="text-sm">{lawyer.userId?.email}</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <Phone className="w-5 h-5 text-gray-400 mr-3" />
                  <span className="text-sm">{lawyer.userId?.phone}</span>
                </div>
              </div>
            </div>

            {/* Office Address */}
            {lawyer.officeAddress && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="font-bold text-gray-900 mb-4">Office Address</h3>
                <div className="flex items-start">
                  <MapPin className="w-5 h-5 text-gray-400 mr-3 mt-1" />
                  <div className="text-sm text-gray-700">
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
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="font-bold text-gray-900 mb-4">Consultation Modes</h3>
                <div className="space-y-2">
                  {lawyer.consultationModes.map((mode, index) => (
                    <div key={index} className="flex items-center text-gray-700">
                      <CheckCircle className="w-5 h-5 text-green-600 mr-3" />
                      <span className="text-sm">{mode}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Availability */}
            {lawyer.availability && lawyer.availability.days && lawyer.availability.days.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="font-bold text-gray-900 mb-4">Availability</h3>
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">Working Days</p>
                  <div className="flex flex-wrap gap-2">
                    {lawyer.availability.days.map((day, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded"
                      >
                        {day.substring(0, 3)}
                      </span>
                    ))}
                  </div>
                </div>

                {lawyer.availability.timeSlots && lawyer.availability.timeSlots.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Time Slots</p>
                    <div className="space-y-1">
                      {lawyer.availability.timeSlots.map((slot, index) => (
                        <div key={index} className="flex items-center text-sm text-gray-700">
                          <Clock className="w-4 h-4 text-gray-400 mr-2" />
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
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="font-bold text-gray-900 mb-4">Languages</h3>
                <div className="flex flex-wrap gap-2">
                  {lawyer.languages.map((lang, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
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
