import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import es from './es';
import en from './en';

const LANGUAGE_KEY = 'lang';

const resolveLanguage = () => {
  if (typeof window === 'undefined') return 'es';

  const saved = localStorage.getItem(LANGUAGE_KEY);
  if (saved === 'es' || saved === 'en') return saved;

  const browserLang = navigator.language?.toLowerCase() || 'es';
  return browserLang.startsWith('en') ? 'en' : 'es';
};

i18n.use(initReactI18next).init({
  resources: {
    es: { translation: es },
    en: { translation: en },
  },
  lng: resolveLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

if (typeof window !== 'undefined') {
  document.documentElement.setAttribute('lang', i18n.language);
}

i18n.on('languageChanged', (lang) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LANGUAGE_KEY, lang);
    document.documentElement.setAttribute('lang', lang);
  }
});

export default i18n;
