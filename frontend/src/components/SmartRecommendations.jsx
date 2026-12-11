import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  MapPin,
  Scale,
  Sparkles,
  Loader2,
  Eye,
  CalendarPlus,
  Briefcase,
  Clock,
  Star,
  IndianRupee,
  BadgeCheck
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getLawyerRecommendations } from '../services/lawyerService';

const SPECIALIZATIONS = [
  { value: 'Criminal Law', key: 'criminal' },
  { value: 'Family Law', key: 'family' },
  { value: 'Property Law', key: 'property' },
  { value: 'Consumer Protection', key: 'consumer' },
  { value: 'Cybercrime', key: 'cybercrime' },
  { value: 'Employment Law', key: 'employment' },
  { value: 'Constitutional Law', key: 'constitutional' },
  { value: 'Business Law', key: 'business' },
  { value: 'Tax Law', key: 'tax' },
  { value: 'Immigration Law', key: 'immigration' }
];

const CITIES = ['Chennai', 'Coimbatore', 'Madurai', 'Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Kochi', 'Puducherry'];

const SmartRecommendations = ({ hideHeader = false }) => {
  const { t } = useTranslation();
  const [city, setCity] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFind = async () => {
    if (!city.trim() && !specialization) {
      toast.error(t('smartMatch.toastSelect'));
      return;
    }
    try {
      setLoading(true);
      const response = await getLawyerRecommendations({
        city: city.trim() || undefined,
        specialization: specialization || undefined
      });
      setRecommendations(response.data?.recommendations || []);
      setHasSearched(true);
    } catch (error) {
      toast.error(error.message || t('smartMatch.toastFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mb-8">
      {/* Header */}
      {!hideHeader && (
      <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center shadow-md shadow-purple-600/25">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-navy-900">{t('smartMatch.title')}</h2>
          <p className="text-sm text-slate-500">{t('smartMatch.subtitle')}</p>
        </div>
      </div>
      )}

      {/* Filters */}
      <div className="p-6 border-b border-slate-100">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              <MapPin className="w-4 h-4 inline mr-1 text-navy-600" />
              {t('smartMatch.yourLocation')}
            </label>
            <input
              type="text"
              list="smart-match-cities"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={t('smartMatch.locationPlaceholder')}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm text-gray-800 placeholder-gray-400 transition focus:outline-none focus:ring-2 focus:ring-gold-500/40 focus:border-gold-500"
            />
            <datalist id="smart-match-cities">
              {CITIES.map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              <Scale className="w-4 h-4 inline mr-1 text-navy-600" />
              {t('smartMatch.legalIssue')}
            </label>
            <select
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm text-gray-800 transition focus:outline-none focus:ring-2 focus:ring-gold-500/40 focus:border-gold-500 appearance-none cursor-pointer"
            >
              <option value="">{t('smartMatch.selectSpecialization')}</option>
              {SPECIALIZATIONS.map((s) => (
                <option key={s.value} value={s.value}>{t(`smartMatch.spec.${s.key}`)}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleFind}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-navy-800 hover:bg-navy-900 disabled:opacity-50 text-white font-semibold py-2.5 px-4 rounded-xl transition-all shadow-md"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? t('smartMatch.finding') : t('smartMatch.findLawyers')}
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {hasSearched && (
        <div className="p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-navy-600 mb-4" />
              <p className="text-slate-500">{t('smartMatch.matching')}</p>
            </div>
          ) : recommendations.length === 0 ? (
            <div className="text-center py-12">
              <Briefcase className="w-14 h-14 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-navy-900 mb-2">{t('smartMatch.noMatchTitle')}</h3>
              <p className="text-slate-500 text-sm max-w-md mx-auto">
                {t('smartMatch.noMatchDesc')}
              </p>
              <Link
                to="/client/lawyers"
                className="inline-flex items-center gap-2 mt-5 bg-navy-800 hover:bg-navy-900 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all"
              >
                <Eye className="w-4 h-4" />
                {t('smartMatch.browseAll')}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {recommendations.map((lawyer) => (
                <div
                  key={lawyer._id}
                  className="border border-slate-200 rounded-2xl p-5 hover:border-navy-300 hover:shadow-lg transition-all bg-gradient-to-br from-white to-slate-50/50 flex flex-col"
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-navy-800 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                      {lawyer.userId?.fullName?.charAt(0)?.toUpperCase() || 'L'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-navy-900 truncate flex items-center gap-1.5">
                        {lawyer.userId?.fullName || 'Lawyer'}
                        <BadgeCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      </h3>
                      <p className="text-xs text-slate-500">{t('smartMatch.bar')} {lawyer.barCouncilNumber || 'N/A'}</p>
                    </div>
                    {lawyer.matchScore > 0 && (
                      <span className="px-2 py-1 bg-gold-100 text-gold-700 text-xs font-bold rounded-lg flex-shrink-0">
                        {lawyer.matchScore}%
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {lawyer.specialization?.slice(0, 2).map((spec) => (
                      <span key={spec} className="px-2 py-0.5 bg-navy-50 text-navy-700 text-xs font-medium rounded-full">
                        {spec}
                      </span>
                    ))}
                    {lawyer.specialization?.length > 2 && (
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                        +{lawyer.specialization.length - 2}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 text-sm text-slate-600 mb-3 flex-1">
                    <p className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {t('smartMatch.yearsExperience', { count: lawyer.experience || 0 })}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      {[lawyer.officeAddress?.city, lawyer.officeAddress?.state].filter(Boolean).join(', ') || t('smartMatch.locationNotSpecified')}
                    </p>
                    <p className="flex items-center gap-2">
                      <IndianRupee className="w-4 h-4 text-slate-400" />
                      ₹{lawyer.consultationFee || 0} {t('smartMatch.perConsultation')}
                    </p>
                    {lawyer.rating?.average > 0 && (
                      <p className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                        {lawyer.rating.average.toFixed(1)} ({t('smartMatch.reviews', { count: lawyer.rating.count })})
                      </p>
                    )}
                  </div>

                  {lawyer.matchReasons?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {lawyer.matchReasons.map((reason) => (
                        <span key={reason} className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-medium rounded-full">
                          {reason}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2 pt-3 border-t border-slate-100">
                    <Link
                      to={`/client/lawyers/${lawyer._id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-navy-800 hover:bg-navy-900 text-white rounded-xl text-sm font-semibold transition"
                    >
                      <Eye className="w-4 h-4" />
                      {t('common.viewProfile')}
                    </Link>
                    <Link
                      to={`/client/appointments/book/${lawyer.userId?._id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-gold-500 hover:bg-gold-400 text-navy-900 rounded-xl text-sm font-bold transition"
                    >
                      <CalendarPlus className="w-4 h-4" />
                      {t('smartMatch.book')}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SmartRecommendations;
