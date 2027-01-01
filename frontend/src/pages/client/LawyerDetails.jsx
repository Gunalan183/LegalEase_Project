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
  BadgeCheck,
  Award,
  Clock,
  MessageSquare,
  Send,
  Loader2,
  Scale,
  GraduationCap,
  Globe,
  Video,
  Wallet,
  ShieldCheck
} from 'lucide-react';
import { getLawyerById } from '../../services/lawyerService';
import { sendMessage } from '../../services/messageService';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';

const StarRating = ({ value }) => {
  const rounded = Math.round(value || 0);
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${i <= rounded ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`}
        />
      ))}
    </div>
  );
};

const SectionCard = ({ icon: Icon, title, children, className = '' }) => (
  <div className={`bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden ${className}`}>
    <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center shadow-sm">
        <Icon className="w-4.5 h-4.5 text-gold-400" />
      </div>
      <h2 className="text-lg font-bold text-navy-900">{title}</h2>
    </div>
    <div className="p-6">{children}</div>
  </div>
);

const LawyerDetails = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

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

  const handleSendMessage = async () => {
    if (!messageText.trim() || sendingMessage) return;
    setSendingMessage(true);
    try {
      await sendMessage(lawyer.userId._id, messageText.trim());
      toast.success(t('messages.sentSuccess'));
      setShowMessageModal(false);
      setMessageText('');
    } catch (error) {
      toast.error(error.message || t('messages.sendFailed'));
    } finally {
      setSendingMessage(false);
    }
  };

  const modeIcon = (mode) => {
    const m = (mode || '').toLowerCase();
    if (m.includes('video')) return Video;
    if (m.includes('phone')) return Phone;
    return MapPin;
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50 flex items-center justify-center">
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
      <div className="min-h-[60vh] bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50 flex items-center justify-center">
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Back */}
        <Link
          to="/client/lawyers"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-navy-800 bg-white border border-slate-200 hover:border-navy-300 px-4 py-2 rounded-full transition-all mb-6 shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Lawyers
        </Link>

        {/* ===== HERO CARD ===== */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden mb-6">
          {/* Cover */}
          <div className="relative h-32 sm:h-44 bg-gradient-to-br from-navy-900 via-navy-800 to-[#1a2b4a]">
            <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />
            <div className="absolute -top-14 -right-10 w-56 h-56 rounded-full bg-gold-500/20 blur-3xl" />
            <div className="absolute -bottom-16 left-1/4 w-48 h-48 rounded-full bg-blue-400/10 blur-3xl" />
          </div>

          <div className="px-5 sm:px-8 pb-7">
            <div className="flex flex-col lg:flex-row lg:items-end gap-6 -mt-14 sm:-mt-16 relative">
              {/* Avatar */}
              <div className="flex-shrink-0 self-start">
                <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-3xl bg-gradient-to-br from-navy-700 via-navy-800 to-navy-900 flex items-center justify-center text-white text-5xl font-bold shadow-2xl ring-4 ring-white relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  <span className="relative">{lawyer.userId?.fullName?.charAt(0).toUpperCase() || 'L'}</span>
                </div>
              </div>

              {/* Identity */}
              <div className="flex-1 min-w-0 pt-2 lg:pt-20 lg:pb-1">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h1 className="text-3xl sm:text-4xl font-bold text-navy-900 tracking-tight">
                    {lawyer.userId?.fullName}
                  </h1>
                  {lawyer.barCouncilNumber && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-200">
                      <BadgeCheck className="w-4 h-4" />
                      Verified Lawyer
                    </span>
                  )}
                </div>

                {/* Rating + meta */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4 text-sm">
                  <div className="flex items-center gap-2">
                    <StarRating value={lawyer.rating?.average} />
                    <span className="font-bold text-navy-900">{lawyer.rating?.average?.toFixed(1) || '0.0'}</span>
                    <span className="text-slate-400">({lawyer.rating?.count || 0} reviews)</span>
                  </div>
                  <span className="hidden sm:inline w-px h-4 bg-slate-200" />
                  <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                    <Briefcase className="w-4 h-4 text-navy-500" />
                    {lawyer.experience}+ yrs experience
                  </span>
                  {lawyer.officeAddress?.city && (
                    <>
                      <span className="hidden sm:inline w-px h-4 bg-slate-200" />
                      <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                        <MapPin className="w-4 h-4 text-navy-500" />
                        {lawyer.officeAddress.city}{lawyer.officeAddress.state ? `, ${lawyer.officeAddress.state}` : ''}
                      </span>
                    </>
                  )}
                </div>

                {/* Specializations */}
                <div className="flex flex-wrap gap-2">
                  {lawyer.specialization?.map((spec, index) => (
                    <span
                      key={index}
                      className="px-3.5 py-1.5 bg-navy-800 text-white text-xs font-semibold rounded-full shadow-sm"
                    >
                      {spec}
                    </span>
                  ))}
                  {lawyer.languages?.length > 0 && (
                    <span className="px-3.5 py-1.5 bg-gold-50 text-gold-700 border border-gold-200 text-xs font-semibold rounded-full flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5" />
                      {lawyer.languages.slice(0, 3).join(', ')}
                      {lawyer.languages.length > 3 && ` +${lawyer.languages.length - 3}`}
                    </span>
                  )}
                </div>
              </div>

              {/* Fee highlight */}
              <div className="lg:pb-1 flex-shrink-0">
                <div className="bg-gradient-to-br from-gold-400 to-gold-500 rounded-2xl px-6 py-4 shadow-lg shadow-gold-500/30 text-center">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-navy-900/70">Consultation Fee</p>
                  <p className="text-3xl font-extrabold text-navy-900">₹{lawyer.consultationFee}</p>
                  <p className="text-xs font-semibold text-navy-900/70">per session</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===== BODY ===== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-6">
            {/* About */}
            <SectionCard icon={Scale} title="About the Lawyer">
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                {lawyer.about || 'No description provided yet.'}
              </p>
              {lawyer.barCouncilNumber && (
                <div className="mt-5 flex items-center gap-2.5 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <p className="text-sm text-emerald-800">
                    Bar Council verified — <span className="font-semibold">{lawyer.barCouncilNumber}</span>
                  </p>
                </div>
              )}
            </SectionCard>

            {/* Education */}
            {lawyer.education?.length > 0 && (
              <SectionCard icon={GraduationCap} title="Education">
                <div className="relative space-y-5 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
                  {lawyer.education.map((edu, index) => (
                    <div key={index} className="relative flex items-start gap-4 pl-10">
                      <div className="absolute left-0 top-0.5 w-8 h-8 rounded-full bg-navy-800 border-2 border-white shadow flex items-center justify-center">
                        <Award className="w-3.5 h-3.5 text-gold-400" />
                      </div>
                      <div className="flex-1 bg-slate-50 rounded-xl px-4 py-3 border border-slate-100">
                        <h3 className="font-semibold text-navy-900">{edu.degree}</h3>
                        <p className="text-sm text-slate-500">{edu.institution}</p>
                        {edu.year && <p className="text-xs text-slate-400 mt-0.5">{edu.year}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}

            {/* Achievements */}
            {lawyer.achievements?.length > 0 && (
              <SectionCard icon={Award} title="Achievements & Awards">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {lawyer.achievements.map((achievement, index) => (
                    <div key={index} className="border border-slate-100 rounded-xl p-4 hover:border-gold-300 hover:shadow-sm transition-all">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gold-100 flex items-center justify-center flex-shrink-0">
                          <Star className="w-4 h-4 text-gold-600 fill-gold-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-navy-900 text-sm leading-snug">{achievement.title}</h3>
                          {achievement.description && (
                            <p className="text-xs text-slate-500 mt-1">{achievement.description}</p>
                          )}
                          {achievement.year && <p className="text-[11px] text-slate-400 mt-1">{achievement.year}</p>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}

            {/* Reviews placeholder */}
            <SectionCard icon={Star} title="Client Reviews">
              <div className="text-center py-8">
                <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Star className="w-7 h-7 text-slate-300" />
                </div>
                <p className="text-sm font-medium text-slate-500">Reviews feature coming soon</p>
                <p className="text-xs text-slate-400 mt-1">Rated {lawyer.rating?.average?.toFixed(1) || '0.0'} from {lawyer.rating?.count || 0} reviews</p>
              </div>
            </SectionCard>
          </div>

          {/* Right column - sticky */}
          <div className="space-y-6 lg:sticky lg:top-24">
            {/* Booking card */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-900 text-white shadow-xl shadow-navy-900/20">
              <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-gold-500/20 blur-3xl" />
              <div className="relative p-6">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-bold text-lg">Book Consultation</h3>
                  <span className="px-2.5 py-1 bg-emerald-400/20 text-emerald-300 text-[11px] font-bold rounded-full border border-emerald-400/30">
                    {lawyer.totalCases || 0} cases
                  </span>
                </div>

                <button
                  onClick={() => navigate(`/client/appointments/book/${lawyer.userId._id}`)}
                  className="w-full bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-500 hover:to-gold-600 text-navy-900 font-extrabold py-3.5 rounded-xl transition-all shadow-lg shadow-gold-500/30 hover:shadow-xl hover:-translate-y-0.5 flex items-center justify-center gap-2 mb-3"
                >
                  <Calendar className="w-5 h-5" />
                  Book Appointment
                </button>

                <button
                  onClick={() => setShowMessageModal(true)}
                  className="w-full bg-white/10 backdrop-blur border border-white/20 text-white font-semibold py-3 rounded-xl hover:bg-white/20 transition-all flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-5 h-5" />
                  {t('messages.sendMessage')}
                </button>

                <div className="mt-5 pt-5 border-t border-white/15 space-y-2.5 text-sm">
                  <div className="flex items-center gap-2.5 text-navy-100">
                    <Wallet className="w-4 h-4 text-gold-400 flex-shrink-0" />
                    <span>₹{lawyer.consultationFee} per session</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-navy-100">
                    <Briefcase className="w-4 h-4 text-gold-400 flex-shrink-0" />
                    <span>{lawyer.totalCases || 0} cases handled</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact */}
            <SectionCard icon={Phone} title="Contact Information">
              <div className="space-y-3">
                <a href={`mailto:${lawyer.userId?.email}`} className="flex items-center gap-3 group">
                  <div className="w-10 h-10 bg-navy-50 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-navy-800 transition-colors">
                    <Mail className="w-4 h-4 text-navy-600 group-hover:text-gold-400 transition-colors" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wide">Email</p>
                    <p className="text-sm font-medium text-navy-900 truncate group-hover:text-navy-600 transition-colors">{lawyer.userId?.email}</p>
                  </div>
                </a>
                {lawyer.userId?.phone && (
                  <a href={`tel:${lawyer.userId.phone}`} className="flex items-center gap-3 group">
                    <div className="w-10 h-10 bg-navy-50 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-navy-800 transition-colors">
                      <Phone className="w-4 h-4 text-navy-600 group-hover:text-gold-400 transition-colors" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wide">Phone</p>
                      <p className="text-sm font-medium text-navy-900 group-hover:text-navy-600 transition-colors">{lawyer.userId.phone}</p>
                    </div>
                  </a>
                )}
              </div>
            </SectionCard>

            {/* Address */}
            {lawyer.officeAddress && (lawyer.officeAddress.street || lawyer.officeAddress.city) && (
              <SectionCard icon={MapPin} title="Office Address">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-navy-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-4 h-4 text-navy-600" />
                  </div>
                  <div className="text-sm text-slate-600 space-y-0.5">
                    {lawyer.officeAddress.street && <p>{lawyer.officeAddress.street}</p>}
                    {lawyer.officeAddress.city && <p>{lawyer.officeAddress.city}</p>}
                    {lawyer.officeAddress.state && <p>{lawyer.officeAddress.state}</p>}
                    {lawyer.officeAddress.zipCode && <p>{lawyer.officeAddress.zipCode}</p>}
                  </div>
                </div>
              </SectionCard>
            )}

            {/* Consultation modes */}
            {lawyer.consultationModes?.length > 0 && (
              <SectionCard icon={Video} title="Consultation Modes">
                <div className="grid grid-cols-1 gap-2">
                  {lawyer.consultationModes.map((mode, index) => {
                    const Icon = modeIcon(mode);
                    return (
                      <div key={index} className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3 border border-slate-100">
                        <div className="w-9 h-9 bg-white rounded-lg shadow-sm flex items-center justify-center flex-shrink-0">
                          <Icon className="w-4 h-4 text-navy-700" />
                        </div>
                        <span className="text-sm font-medium text-navy-900">{mode}</span>
                        <CheckCircle className="w-4 h-4 text-emerald-500 ml-auto flex-shrink-0" />
                      </div>
                    );
                  })}
                </div>
              </SectionCard>
            )}

            {/* Availability */}
            {lawyer.availability?.days?.length > 0 && (
              <SectionCard icon={Clock} title="Availability">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Working Days</p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => {
                    const isAvailable = lawyer.availability.days.some((day) =>
                      (day || '').toLowerCase().startsWith(d.toLowerCase().slice(0, 3))
                    );
                    return (
                      <span
                        key={d}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${
                          isAvailable
                            ? 'bg-navy-800 text-white border-navy-800'
                            : 'bg-slate-50 text-slate-300 border-slate-200'
                        }`}
                      >
                        {d}
                      </span>
                    );
                  })}
                </div>
                {lawyer.availability.timeSlots?.length > 0 && (
                  <>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Time Slots</p>
                    <div className="flex flex-wrap gap-1.5">
                      {lawyer.availability.timeSlots.map((slot, index) => (
                        <span key={index} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold rounded-lg">
                          {slot.start} – {slot.end}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </SectionCard>
            )}
          </div>
        </div>
      </div>

      {/* Send Message Modal */}
      {showMessageModal && lawyer?.userId && (
        <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl">
            <div className="w-12 h-12 bg-navy-50 rounded-xl flex items-center justify-center mb-4">
              <MessageSquare className="w-6 h-6 text-navy-700" />
            </div>
            <h3 className="text-xl font-bold text-navy-900 mb-1">{t('messages.sendMessage')}</h3>
            <p className="text-sm text-slate-500 mb-5">
              {t('messages.sendTo', { name: lawyer.userId.fullName })}
            </p>
            <textarea
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              rows={5}
              maxLength={2000}
              autoFocus
              placeholder={t('messages.placeholder')}
              className="w-full px-4 py-3 border-2 border-navy-200 rounded-xl bg-white text-navy-900 placeholder-slate-400 transition focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500 resize-none"
            />
            <p className="text-xs text-slate-400 mt-1 text-right">{messageText.length}/2000</p>
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => { setShowMessageModal(false); setMessageText(''); }}
                disabled={sendingMessage}
                className="flex-1 px-4 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold rounded-xl transition-colors"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleSendMessage}
                disabled={!messageText.trim() || sendingMessage}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-navy-800 hover:bg-navy-900 disabled:opacity-40 text-white font-semibold py-2.5 px-4 rounded-xl transition-colors"
              >
                {sendingMessage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {t('messages.send')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LawyerDetails;
