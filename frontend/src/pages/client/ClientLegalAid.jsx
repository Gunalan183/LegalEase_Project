import { HandHeart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LegalAidContent } from '../public/LegalAid';

function ClientLegalAid() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 px-6 py-6 sm:px-8">
        <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gold-500 flex items-center justify-center shadow-lg shadow-gold-500/30 flex-shrink-0">
            <HandHeart className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t('clientLegalAid.title')}</h1>
            <p className="text-navy-100/80 text-sm mt-1">{t('clientLegalAid.subtitle')}</p>
          </div>
        </div>
      </div>

      <LegalAidContent lawyersPath="/client/lawyers" />
    </div>
  );
}

export default ClientLegalAid;
