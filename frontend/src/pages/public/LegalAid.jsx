import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Scale,
  MapPin,
  Building2,
  Phone,
  Mail,
  Globe,
  FileText,
  CheckCircle2,
  AlertCircle,
  Landmark,
  Gavel,
  Users
} from 'lucide-react';
import {
  INDIAN_STATES,
  TAMIL_NADU_DISTRICTS,
  NATIONAL_LEGAL_AID,
  getAuthoritiesForLocation
} from '../../data/legalAidData';

export const LegalAidContent = ({ lawyersPath = '/lawyers' } = {}) => {
  const { t } = useTranslation();
  const [state, setState] = useState('Tamil Nadu');
  const [district, setDistrict] = useState('');
  const [searched, setSearched] = useState(false);

  const isTamilNadu = state === 'Tamil Nadu';
  const authorities = searched ? getAuthoritiesForLocation(state, district) : [];

  const handleSearch = () => {
    if (!state) return;
    if (isTamilNadu && !district) return;
    setSearched(true);
  };

  const handleStateChange = (value) => {
    setState(value);
    setDistrict('');
    setSearched(false);
  };

  const eligibilityItems = t('legalAid.eligibilityItems', { returnObjects: true });
  const applicationSteps = t('legalAid.applicationSteps', { returnObjects: true });

  const typeMeta = {
    state: { icon: Landmark, label: t('legalAid.stateAuthority'), chip: 'bg-navy-100 text-navy-700' },
    district: { icon: Building2, label: t('legalAid.districtAuthority'), chip: 'bg-blue-100 text-blue-700' },
    taluk: { icon: Gavel, label: t('legalAid.talukCommittee'), chip: 'bg-purple-100 text-purple-700' }
  };

  return (
    <>
        {/* Location Selector */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-8">
          <h2 className="text-lg font-bold text-navy-900 mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-navy-600" />
            {t('legalAid.findNearYou')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">{t('legalAid.state')}</label>
              <select
                value={state}
                onChange={(e) => handleStateChange(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-gold-500/40 focus:border-gold-500"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                {t('legalAid.district')} {isTamilNadu && <span className="text-red-500">*</span>}
              </label>
              {isTamilNadu ? (
                <select
                  value={district}
                  onChange={(e) => { setDistrict(e.target.value); setSearched(false); }}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-gold-500/40 focus:border-gold-500"
                >
                  <option value="">{t('legalAid.selectDistrict')}</option>
                  {TAMIL_NADU_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              ) : (
                <div className="w-full px-4 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-sm text-gray-500">
                  {t('legalAid.statewideServices')}
                </div>
              )}
            </div>

            <div className="flex items-end">
              <button
                onClick={handleSearch}
                disabled={!state || (isTamilNadu && !district)}
                className="w-full inline-flex items-center justify-center gap-2 bg-navy-800 hover:bg-navy-900 disabled:opacity-50 text-white font-semibold py-2.5 px-4 rounded-xl transition-all shadow-md"
              >
                <Scale className="w-4 h-4" />
                {t('legalAid.findLegalAid')}
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        {searched && (
          <div className="space-y-6 mb-8">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-navy-900">
                {t('legalAid.availableServices')}{district ? ` — ${district}, ${state}` : ` — ${state}`}
              </h2>
              <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">
                {t('legalAid.freeOfCost')}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {authorities.map((auth) => {
                const meta = typeMeta[auth.type] || typeMeta.state;
                const Icon = meta.icon;
                return (
                  <div key={auth.name} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-navy-100 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-5 h-5 text-navy-700" />
                        </div>
                        <div>
                          <h3 className="font-bold text-navy-900 leading-snug">{auth.name}</h3>
                          <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${meta.chip}`}>
                            {meta.label}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-slate-600 mb-4">
                      {auth.type === 'state' && auth.name === 'Tamil Nadu State Legal Services Authority (TNSLSA)'
                        ? t('legalAid.tnslsaDescription')
                        : auth.description}
                    </p>

                    <div className="space-y-2 text-sm">
                      {auth.address && (
                        <p className="flex items-start gap-2 text-slate-600">
                          <MapPin className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                          {auth.address}
                        </p>
                      )}
                      {auth.phones?.map((p) => (
                        <p key={p} className="flex items-center gap-2 text-slate-600">
                          <Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
                          {p}
                        </p>
                      ))}
                      {auth.helpline && (
                        <p className="flex items-center gap-2 text-slate-600">
                          <Phone className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                          <span className="font-medium text-emerald-700">{t('legalAid.helpline')}: {auth.helpline}</span>
                        </p>
                      )}
                      {auth.tollFree && (
                        <p className="flex items-center gap-2 text-slate-600">
                          <Phone className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                          <span className="font-medium text-emerald-700">{t('legalAid.tollFree')}: {auth.tollFree}</span>
                        </p>
                      )}
                      {auth.email && (
                        <p className="flex items-center gap-2 text-slate-600">
                          <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
                          {auth.email}
                        </p>
                      )}
                      {auth.website && (
                        <a
                          href={auth.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-navy-700 hover:text-navy-900 font-medium"
                        >
                          <Globe className="w-4 h-4 text-slate-400 flex-shrink-0" />
                          {t('legalAid.visitWebsite')}
                        </a>
                      )}
                      {auth.contactNote && (
                        <p className="flex items-start gap-2 text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
                          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          {auth.contactNote}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* National Aid */}
        <div className="bg-gradient-to-br from-navy-900 to-navy-800 rounded-2xl text-white p-6 sm:p-8 mb-8 shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-xl bg-gold-500 flex items-center justify-center">
              <Landmark className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold">{NATIONAL_LEGAL_AID.name}</h2>
              <p className="text-navy-200 text-sm">{t('legalAid.nationalSubtitle')}</p>
            </div>
          </div>
          <p className="text-navy-100/90 text-sm mb-5 max-w-3xl">{t('legalAid.nationalDescription')}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div className="bg-white/10 rounded-xl p-4">
              <p className="text-navy-300 text-xs font-semibold uppercase tracking-wide mb-1">{t('legalAid.helpline')}</p>
              <p className="font-bold text-gold-300">{NATIONAL_LEGAL_AID.helpline}</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <p className="text-navy-300 text-xs font-semibold uppercase tracking-wide mb-1">{t('legalAid.address')}</p>
              <p>{NATIONAL_LEGAL_AID.address}</p>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <p className="text-navy-300 text-xs font-semibold uppercase tracking-wide mb-1">{t('legalAid.applyOnline')}</p>
              <a href={NATIONAL_LEGAL_AID.website} target="_blank" rel="noopener noreferrer" className="text-gold-300 hover:underline font-medium">
                nalsa.gov.in
              </a>
            </div>
            <div className="bg-white/10 rounded-xl p-4">
              <p className="text-navy-300 text-xs font-semibold uppercase tracking-wide mb-1">{t('legalAid.email')}</p>
              <p>{NATIONAL_LEGAL_AID.email}</p>
            </div>
          </div>
        </div>

        {/* Eligibility */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-navy-900 mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              {t('legalAid.whoEligible')}
            </h2>
            <p className="text-sm text-slate-500 mb-4">
              {t('legalAid.eligibleIntro')}
            </p>
            <ul className="space-y-2.5">
              {eligibilityItems.map((criterion) => (
                <li key={criterion} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  {criterion}
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-500 mt-4 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              {t('legalAid.incomeNote')}
            </p>
          </div>

          {/* How to Apply */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-navy-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-navy-600" />
              {t('legalAid.howToApply')}
            </h2>
            <ol className="space-y-3">
              {applicationSteps.map((step, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-navy-800 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <p className="text-sm text-slate-700">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Need a lawyer note */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 flex items-start gap-4">
          <Users className="w-8 h-8 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-navy-900 mb-1">{t('legalAid.paidTitle')}</h3>
            <p className="text-sm text-slate-600">
              {t('legalAid.paidDesc')}
            </p>
            <Link to={lawyersPath} className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-navy-700 hover:text-navy-900">
              {t('legalAid.findLawyersLink')}
            </Link>
          </div>
        </div>
    </>
  );
};
