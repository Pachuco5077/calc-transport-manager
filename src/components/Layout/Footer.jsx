import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-8 border-t border-slate-200/70 bg-white/55 backdrop-blur dark:border-slate-700/60 dark:bg-slate-950/45">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-4 grid gap-5 md:grid-cols-3">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">LogiCalc AI</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t('footer.description')}</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t('footer.project')}</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t('footer.docs')}</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Legal</p>
            <div className="mt-1 flex gap-4 text-sm text-slate-600 dark:text-slate-400">
              <span>{t('footer.privacy')}</span>
              <span>{t('footer.terms')}</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-500">© {year} LogiCalc AI. {t('footer.rights')}</p>
      </div>
    </footer>
  );
};

export default Footer;
