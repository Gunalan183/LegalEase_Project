import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

const LanguageSwitcher = ({ dark = false }) => {
  const { i18n } = useTranslation();
  const current = i18n.language?.startsWith('ta') ? 'ta' : 'en';

  useEffect(() => {
    document.documentElement.lang = current;
  }, [current]);

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div
      className={`inline-flex items-center rounded-lg border p-0.5 ${
        dark
          ? 'border-purple-500/30 bg-white/5'
          : 'border-navy-200 bg-white'
      }`}
      title="Language / மொழி"
    >
      <Globe className={`w-3.5 h-3.5 mx-1.5 ${dark ? 'text-purple-300' : 'text-navy-600'}`} />
      {['en', 'ta'].map((lng) => (
        <button
          key={lng}
          onClick={() => changeLanguage(lng)}
          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
            current === lng
              ? dark
                ? 'bg-purple-600 text-white'
                : 'bg-navy-800 text-white'
              : dark
                ? 'text-slate-400 hover:text-white'
                : 'text-gray-500 hover:text-navy-800'
          }`}
        >
          {lng === 'en' ? 'EN' : 'தமிழ்'}
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitcher;
