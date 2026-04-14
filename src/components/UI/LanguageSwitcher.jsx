import { useTranslation } from 'react-i18next';

const languages = [
  { code: 'es', label: 'ES' },
  { code: 'en', label: 'EN' },
];

const LanguageSwitcher = () => {
  const { i18n, t } = useTranslation();
  const current = i18n.language.startsWith('en') ? 'en' : 'es';

  return (
    <div className="flex items-center gap-2">
      <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400">{t('language.label')}</span>
      <select
        value={current}
        onChange={(e) => i18n.changeLanguage(e.target.value)}
        className="rounded-xl border border-slate-300/70 bg-white/80 px-3 py-2 text-sm text-slate-700 shadow-sm backdrop-blur transition hover:border-cyan-400 dark:border-slate-600 dark:bg-slate-900/70 dark:text-slate-100"
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguageSwitcher;
