import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Star, Video, Phone, Building2, GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';
import { getLawyerById } from '../../services/lawyerService';
import { useAuth } from '../../context/AuthContext';

const LawyerDetail = () => {
  const { id } = useParams();
  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadLawyer = async () => {
      setLoading(true);
      const result = await getLawyerById(id);
      setLawyer(result.lawyer);
      if (!result.success) toast(result.message || 'Lawyer not found');
      setLoading(false);
    };

    loadLawyer();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading lawyer profile...</p>
      </div>
    );
  }

  if (!lawyer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Lawyer not found.</p>
      </div>
    );
  }

  const book = () => {
    if (!isAuthenticated) {
      toast.error('Please login as a client to book an appointment');
      navigate('/login');
      return;
    }
    if (user?.role !== 'client') {
      toast.error('Only clients can book appointments');
      return;
    }
    navigate(`/client/appointments/book/${lawyer.id}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-5xl mx-auto px-4">
        <Link to="/lawyers" className="inline-flex items-center text-sm text-navy-700 mb-6">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to lawyers
        </Link>

        <div className="card">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-navy-900">{lawyer.name}</h1>
              <p className="text-gray-600 mt-1">{lawyer.specialization?.join(' · ') || 'General practice'}</p>
              <p className="text-sm text-gray-500 mt-2 flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {lawyer.city}{lawyer.state ? `, ${lawyer.state}` : ''}
              </p>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-sm">
                <span className="flex items-center text-gold-700">
                  <Star className="w-4 h-4 fill-gold-500 mr-1" />
                  {lawyer.rating?.toFixed?.(1) ?? lawyer.rating} ({lawyer.reviews || 0} reviews)
                </span>
                <span>{lawyer.experience ?? 0} years experience</span>
                <span>{lawyer.totalCases || 0} cases</span>
              </div>
            </div>
            <div className="bg-navy-50 rounded-xl p-4 min-w-[220px]">
              <p className="text-sm text-gray-600">Consultation fee</p>
              <p className="text-2xl font-bold text-navy-900">₹{lawyer.consultationFee}</p>
              <button onClick={book} className="btn-primary w-full mt-4">
                Book appointment
              </button>
            </div>
          </div>

          <p className="mt-6 text-gray-700 leading-relaxed">{lawyer.about}</p>

          <div className="grid md:grid-cols-3 gap-6 mt-8">
            <div>
              <h3 className="font-semibold text-navy-900 mb-2">Bar council</h3>
              <p className="text-sm text-gray-600">{lawyer.barCouncilNumber || 'Not provided'}</p>
            </div>
            <div>
              <h3 className="font-semibold text-navy-900 mb-2">Languages</h3>
              <p className="text-sm text-gray-600">{lawyer.languages?.join(', ') || 'Not provided'}</p>
            </div>
            <div>
              <h3 className="font-semibold text-navy-900 mb-2">Available days</h3>
              <p className="text-sm text-gray-600">{lawyer.availabilityDays?.join(', ') || 'Not provided'}</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mt-8">
            <div>
              <h3 className="font-semibold text-navy-900 mb-2">Office address</h3>
              <p className="text-sm text-gray-600">
                {lawyer.officeAddress?.street || ''}
                {lawyer.officeAddress?.city ? `, ${lawyer.officeAddress.city}` : ''}
                {lawyer.officeAddress?.state ? `, ${lawyer.officeAddress.state}` : ''}
                {lawyer.officeAddress?.zipCode ? ` - ${lawyer.officeAddress.zipCode}` : ''}
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-navy-900 mb-2 flex items-center gap-2">
                <GraduationCap className="w-4 h-4" /> Education
              </h3>
              {(lawyer.education || []).length ? (
                lawyer.education.map((item, index) => (
                  <p key={index} className="text-sm text-gray-600">{item.degree}, {item.institution} ({item.year})</p>
                ))
              ) : (
                <p className="text-sm text-gray-600">Not provided</p>
              )}
            </div>
          </div>

          <div className="mt-6">
            <h3 className="font-semibold text-navy-900 mb-2">Consultation modes</h3>
            <div className="flex flex-wrap gap-2">
              {(lawyer.consultationModes || []).map((mode) => (
                <span key={mode} className="px-3 py-1 bg-gray-100 rounded-full text-sm flex items-center gap-1">
                  {mode === 'Video Call' && <Video className="w-3 h-3" />}
                  {mode === 'Phone Call' && <Phone className="w-3 h-3" />}
                  {mode === 'In-Person' && <Building2 className="w-3 h-3" />}
                  {mode}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LawyerDetail;
